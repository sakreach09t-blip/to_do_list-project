function createButton(label, className, onClick, iconName) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;

  if (iconName) {
    const icon = document.createElement('span');
    icon.className = 'material-icons';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = iconName;
    button.append(icon);
  }

  button.append(document.createTextNode(label));
  button.addEventListener('click', onClick);
  return button;
}

export function createTaskElement(task, { onToggle, onEdit, onDelete }) {
  const item = document.createElement('li');
  item.className = `task-item${task.completed ? ' is-completed' : ''}`;

  const row = document.createElement('div');
  row.className = 'task-row';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'task-checkbox';
  checkbox.checked = task.completed;
  checkbox.setAttribute(
    'aria-label',
    `${task.completed ? 'Mark' : 'Complete'} "${task.title}"`
  );
  checkbox.addEventListener('change', () => onToggle(task, checkbox.checked));

  const content = document.createElement('div');
  content.className = 'task-content';

  const title = document.createElement('h3');
  title.className = 'task-title';
  title.textContent = task.title;

  const heading = document.createElement('div');
  heading.className = 'task-heading';
  const status = document.createElement('span');
  status.className = `task-status ${task.completed ? 'is-completed' : 'is-in-progress'}`;
  const statusIcon = document.createElement('span');
  statusIcon.className = 'material-icons';
  statusIcon.setAttribute('aria-hidden', 'true');
  statusIcon.textContent = task.completed ? 'check_circle' : 'schedule';
  status.append(statusIcon);
  status.append(document.createTextNode(task.completed ? 'Complete' : 'In progress'));
  heading.append(title, status);
  content.append(heading);

  if (task.description) {
    const description = document.createElement('p');
    description.className = 'task-description';
    description.textContent = task.description;
    content.append(description);
  }

  if (task.createdAt && !Number.isNaN(Date.parse(task.createdAt))) {
    const meta = document.createElement('p');
    meta.className = 'task-meta';
    const dateIcon = document.createElement('span');
    dateIcon.className = 'material-icons';
    dateIcon.setAttribute('aria-hidden', 'true');
    dateIcon.textContent = 'schedule';
    const dateLabel = document.createElement('span');
    dateLabel.textContent = `Added ${new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
    }).format(new Date(task.createdAt))}`;
    meta.append(dateIcon, dateLabel);
    content.append(meta);
  }

  const actions = document.createElement('div');
  actions.className = 'task-actions';
  actions.append(
    createButton(
      'Edit',
      'button button-quiet',
      () => {
        editForm.hidden = !editForm.hidden;
      },
      'edit'
    ),
    createButton(
      'Delete',
      'button button-danger',
      () => onDelete(task),
      'delete_outline'
    )
  );

  row.append(checkbox, content, actions);

  const editForm = document.createElement('form');
  editForm.className = 'edit-form';
  editForm.hidden = true;

  const titleLabel = document.createElement('label');
  titleLabel.textContent = 'Title';
  const titleInput = document.createElement('input');
  titleInput.name = 'title';
  titleInput.type = 'text';
  titleInput.maxLength = 120;
  titleInput.required = true;
  titleInput.value = task.title;
  titleLabel.append(titleInput);

  const descriptionLabel = document.createElement('label');
  descriptionLabel.textContent = 'Description';
  const descriptionInput = document.createElement('textarea');
  descriptionInput.name = 'description';
  descriptionInput.rows = 2;
  descriptionInput.maxLength = 1000;
  descriptionInput.value = task.description || '';
  descriptionLabel.append(descriptionInput);

  const editActions = document.createElement('div');
  editActions.className = 'edit-actions';
  const saveButton = document.createElement('button');
  saveButton.type = 'submit';
  saveButton.className = 'button button-primary';
  saveButton.textContent = 'Save changes';
  editActions.append(
    saveButton,
    createButton('Cancel', 'button button-quiet', () => {
      editForm.hidden = true;
    })
  );

  editForm.append(titleLabel, descriptionLabel, editActions);
  editForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    saveButton.disabled = true;
    const saved = await onEdit(task, {
      title: titleInput.value,
      description: descriptionInput.value,
    });
    saveButton.disabled = false;

    if (saved) {
      editForm.hidden = true;
    }
  });

  item.append(row, editForm);
  return item;
}