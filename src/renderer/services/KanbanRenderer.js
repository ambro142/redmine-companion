class KanbanRenderer {
    static render(container, board, options = {}) {
        const statuses = [...(board.statuses || [])]
            .sort((a, b) => (Number(a.position) || 0) - (Number(b.position) || 0));
        const issues = board.issues || [];
        container.innerHTML = "";

        // Нет задач по выбранным фильтрам - скрываем доску целиком,
        // остаётся только сообщение (пустые колонки не показываем).
        if (!issues.length) {
            container.className = "kanban-board kanban-empty";
            container.textContent = I18nService.t(
                statuses.length ? "kanban.noIssues" : "kanban.noData"
            );
            return;
        }

        if (!statuses.length) {
            container.textContent = I18nService.t("kanban.noData");
            container.className = "kanban-board kanban-empty";
            return;
        }

        container.className = "kanban-board";
        statuses.forEach(status => {
            const column = document.createElement("section");
            column.className = "kanban-column";
            column.dataset.statusId = String(status.id);

            const columnIssues = issues.filter(issue =>
                String(issue.status?.id) === String(status.id)
            );

            const header = document.createElement("div");
            header.className = "kanban-column-header";

            const title = document.createElement("span");
            title.className = "kanban-column-title";
            title.textContent = I18nService.status(status.name);

            const count = document.createElement("span");
            count.className = "kanban-column-count";
            count.textContent = String(columnIssues.length);
            header.append(title, count);

            const body = document.createElement("div");
            body.className = "kanban-column-body";

            if (!columnIssues.length) {
                const empty = document.createElement("div");
                empty.className = "kanban-column-empty";
                empty.textContent = I18nService.t("kanban.columnEmpty");
                body.appendChild(empty);
            }

            columnIssues.forEach(issue => body.appendChild(KanbanRenderer.createCard(issue)));
            column.append(header, body);
            KanbanRenderer.wireDropZone(column, options);
            container.appendChild(column);
        });

        
    }

    static createCard(issue) {
        const card = document.createElement("article");
        card.className = "kanban-card";
        card.draggable = true;
        card.dataset.issueId = String(issue.id);

        const projectLine = document.createElement("div");
        projectLine.className = "kanban-card-project";

        const project = document.createElement("span");
        project.className = "kanban-card-project-name";
        project.textContent = issue.project?.name || I18nService.t("common.noProject");

        const id = document.createElement("span");
        id.className = "issue-id";
        id.textContent = "#" + issue.id;
        projectLine.append(project, id);

        const subject = document.createElement("div");
        subject.className = "kanban-card-subject";
        subject.textContent = issue.subject || "";

        const meta = document.createElement("div");
        meta.className = "kanban-card-meta";

        if (issue.tracker?.name) {
            const tracker = document.createElement("span");
            tracker.className = "tracker-tag";
            tracker.textContent = issue.tracker.name;
            meta.appendChild(tracker);
        }

        if (issue.priority?.name) {
            const priority = document.createElement("span");
            priority.className = "priority-tag " + IssueRenderer.getPriorityClass(issue.priority.name);
            priority.textContent = I18nService.priority(issue.priority.name);
            meta.appendChild(priority);
        }

        card.append(projectLine, subject, meta);
        let lastDragAt = 0;

        card.addEventListener("dragstart", event => {
            lastDragAt = Date.now();
            event.dataTransfer.effectAllowed = "move";
            event.dataTransfer.setData("text/plain", String(issue.id));
            card.classList.add("dragging");
        });

        card.addEventListener("dragend", () => {
            card.classList.remove("dragging");
        });

        card.addEventListener("click", () => {
            if (Date.now() - lastDragAt > 500) window.api.openIssue(issue.id);
        });

        return card;
    }

    static wireDropZone(column, options) {
        column.addEventListener("dragover", event => {
            event.preventDefault();
            event.dataTransfer.dropEffect = "move";
            column.classList.add("kanban-column-dragover");
        });

        column.addEventListener("dragleave", event => {
            if (!column.contains(event.relatedTarget))
                column.classList.remove("kanban-column-dragover");
        });

        column.addEventListener("drop", async event => {
            event.preventDefault();
            column.classList.remove("kanban-column-dragover");
            const issueId = Number(event.dataTransfer.getData("text/plain"));
            const statusId = Number(column.dataset.statusId);
            if (!Number.isInteger(issueId) || !Number.isInteger(statusId) || !options.onDrop)
                return;
            await options.onDrop(issueId, statusId);
        });
    }
}
window.KanbanRenderer = KanbanRenderer;
