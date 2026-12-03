import { v4 as uuid } from 'uuid';
import useFileDialogs from './useFileDialogs';
import { toast } from 'vue-sonner';
import useCurrentTab from './useCurrentTab';
import useProjectStoreFactory from './useProjectStoreFactory';
import { computed, nextTick, ref } from 'vue';
import { sortBy, debounce, startsWith, cloneDeep } from 'lodash';

export const namespace = 'pages/';

const maxRecentlyClosedProjects = 20;

export default function () {
    const { currentTab, setTabFromProject } = useCurrentTab();

    const projects = ref([]);
    const recentlyClosedProjects = ref([]);

    const currentProject = computed(() => {
        return findProjectByTabId(currentTab.value);
    });

    /**
     * Make a new project store.
     *
     * @param {String} id
     *
     * @returns {Store}
     */
    function makeProjectStore(id = null) {
        id = id ?? uuid();

        const name = startsWith(id, namespace) ? id : namespace + id;

        return useProjectStoreFactory(name)();
    }

    /**
     * Add a new project.
     *
     * @param {string|null} id
     *
     * @returns {Store|null}
     */
    function addNewProject(id = null) {
        const newProject = makeProjectStore(id);

        newProject.$patch((state) => (state.tab.kind = 'new'));

        projects.value.push(newProject);

        setTabFromProject(newProject);

        return newProject;
    }

    /**
     * Sync the project state with the given data.
     *
     * @param {Store} project
     * @param {*} data
     */
    function syncProjectStateWithData(project, data) {
        project.$patch((state) => {
            state.page = data.page;
            state.settings = data.settings;
            state.tab.name = data.tab.name;
            state.tab.saved_project_id = data.tab.saved_project_id;
            state.tab.kind = data.tab.kind ?? 'project';

            // Here we will port old editors that don't contain the newly added
            // properties from the new v1.9.0 update. v1.9.0 has also added a
            // new "version" property to projects, so we can target this
            // property to determine if we need to add these attributes.
            if (!data.hasOwnProperty('version')) {
                state.page.editors.map((editor) => {
                    editor.added = [];
                    editor.removed = [];
                    editor.focused = [];
                });
            }

            // Here we will port the old orientation setting,
            // so templates that were saved in an older
            // version can be restored properly.
            if (['portrait', 'landscape'].includes(state.page.orientation)) {
                state.page.orientation = 'left';
            }
        });
    }

    /**
     * Start a new project with an empty editor.
     *
     * @param {Store} project
     *
     * @returns {Store}
     */
    function startProjectFromScratch(project) {
        project.$patch((state) => {
            state.tab.kind = 'project';
            state.settings.paddingLocked = false;
        });

        return project;
    }

    /**
     * Start a new project with a saved template.
     *
     * @param {Store} project
     * @param {*} template
     *
     * @returns {Store}
     */
    function startProjectFromTemplate(project, template) {
        syncProjectStateWithData(project, cloneDeep(template));

        project.$patch((state) => {
            state.tab.kind = 'project';
            state.tab.saved_project_id = null;
        });

        return project;
    }

    /**
     * Attempt to import a new project from a JSON file.
     */
    async function importNewProject() {
        const file = await useFileDialogs().openFile('project');

        if (!file) {
            return;
        }

        let data;

        try {
            data = JSON.parse(await file.text());
        } catch (error) {
            if (!(error instanceof SyntaxError)) {
                throw error;
            }

            return toast.error('This file does not contain valid JSON.');
        }

        if (!data?.tab || !data?.settings || !Array.isArray(data?.page?.editors)) {
            return toast.error('This file is not a Showcode configuration.');
        }

        const project = addNewProject();

        if (project) {
            syncProjectStateWithData(project, data);
        }
    }

    /**
     * Add a new project from the given template.
     *
     * @param {*} template
     *
     * @returns {Store}
     */
    function addProjectFromTemplate(template) {
        const project = addNewProject();

        return startProjectFromTemplate(project, template);
    }

    /**
     * Add a new project from the given saved project.
     *
     * @param {*} savedProject
     *
     * @returns {Store}
     */
    function addProjectFromSavedProject(savedProject) {
        const data = cloneDeep(savedProject);

        data.tab.saved_project_id = savedProject.tab.id;

        const project = addNewProject();

        if (project) {
            syncProjectStateWithData(project, data);

            project.$patch((state) => (state.modified = false));
        }

        return project;
    }

    /**
     * Find a project by its tab ID.
     *
     * @param {String} tabId
     *
     * @returns {Store|null}
     */
    function findProjectByTabId(tabId) {
        return projects.value.find((project) => project.tab.id === tabId);
    }

    /**
     * Duplicate a project.
     *
     * @param {Store} project
     *
     * @returns {Store|null}
     */
    function duplicateProject(project) {
        const data = project.clone();

        const newProject = addNewProject();

        if (newProject) {
            syncProjectStateWithData(newProject, data);

            newProject.$patch((state) => (state.tab.saved_project_id = null));
        }

        return newProject;
    }

    /**
     * Remember a closed project for the current session.
     *
     * @param {Store} project
     * @param {Number} index
     */
    function rememberClosedProject(project, index) {
        recentlyClosedProjects.value.unshift({
            data: project.clone(),
            index,
        });

        recentlyClosedProjects.value = recentlyClosedProjects.value.slice(
            0,
            maxRecentlyClosedProjects
        );
    }

    /**
     * Delete a project.
     *
     * @param {Store} project
     */
    function deleteProject(project, { remember = true } = {}) {
        const index = projects.value.findIndex((p) => p.tab.id === project.tab.id);

        if (index === -1) {
            return;
        }

        const storeId = project.$id;

        if (remember) {
            rememberClosedProject(project, index);
        }

        projects.value.splice(index, 1);

        if (projects.value.length === 0) {
            addNewProject();
        } else if (currentTab.value === project.tab.id) {
            // Only switch tabs if we're closing the currently active
            // project. We'll try to switch to the next project,
            // or the previous one if we were at the end.
            setTabFromProject(projects.value[index] || projects.value[index - 1]);
        }

        // Defer store cleanup to the next tick so Vue can
        // finish its rendering cycle before the store
        // is disposed and removed from localStorage.
        nextTick(() => {
            project.$dispose();
            localStorage.removeItem(storeId);
        });
    }

    /**
     * Reopen the most recently closed project.
     *
     * @returns {Store|null}
     */
    function reopenClosedProject() {
        const closedProject = recentlyClosedProjects.value.shift();

        if (!closedProject) {
            return null;
        }

        const project = makeProjectStore();

        syncProjectStateWithData(project, closedProject.data);

        project.$patch((state) => {
            state.modified = closedProject.data.modified;
            state.viewport = closedProject.data.viewport;
            state.version = closedProject.data.version;
        });

        projects.value.splice(Math.min(closedProject.index, projects.value.length), 0, project);

        setTabFromProject(project);

        return project;
    }

    /**
     * Hydrate the projects from local storage.
     */
    function hydrateFromStorage() {
        const stored = Object.keys(localStorage)
            .filter((key) => key.startsWith(namespace))
            .map((key) => makeProjectStore(key));

        projects.value = sortBy(stored, ({ tab }) => tab.order ?? tab.created_at);
    }

    /**
     * Sync the project tab order when they have changed.
     */
    const syncTabOrder = debounce(() => {
        projects.value.map((project, index) => {
            project.$patch((state) => (state.tab.order = index));
        });
    }, 2500);

    return {
        projects,
        syncTabOrder,
        addNewProject,
        deleteProject,
        reopenClosedProject,
        recentlyClosedProjects,
        duplicateProject,
        currentProject,
        importNewProject,
        findProjectByTabId,
        hydrateFromStorage,
        startProjectFromScratch,
        startProjectFromTemplate,
        addProjectFromTemplate,
        addProjectFromSavedProject,
    };
}
