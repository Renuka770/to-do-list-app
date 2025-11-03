let lists = JSON.parse(localStorage.getItem('todo_lists_v2')) || [{id:'default',name:'General',tasks:[]}];
let activeListId = localStorage.getItem('todo_active_list_v2') || 'default';
let editingTask = null;

const listsContainer = document.getElementById('listsContainer');
const tasksContainer = document.getElementById('tasksContainer');
const activeListTitle = document.getElementById('activeListTitle');

const taskTextInput = document.getElementById('taskText');
const taskDueInput = document.getElementById('taskDue');
const addTaskBtn = document.getElementById('addTaskBtn');

const newListNameInput = document.getElementById('newListName');
const createListBtn = document.getElementById('createListBtn');

const searchTasks = document.getElementById('searchTasks');
const filterTasks = document.getElementById('filterTasks');

const editModal = document.getElementById('editModal');
const editTaskText = document.getElementById('editTaskText');
const editTaskDue = document.getElementById('editTaskDue');
const editTaskCompleted = document.getElementById('editTaskCompleted');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const saveEditBtn = document.getElementById('saveEditBtn');

function save() {
  localStorage.setItem('todo_lists_v2', JSON.stringify(lists));
  localStorage.setItem('todo_active_list_v2', activeListId);
}

function uid(prefix='id'){return prefix+'_'+Math.random().toString(36).slice(2,9);}

function sortTasks(tasks){
  return tasks.sort((a,b)=>{
    if(a.completed!==b.completed) return a.completed?1:-1;
    if(a.due && b.due) return new Date(a.due)-new Date(b.due);
    if(a.due) return -1;
    if(b.due) return 1;
    return new Date(a.createdAt)-new Date(b.createdAt);
  });
}

function renderLists() {
  listsContainer.innerHTML = '';
  lists.forEach(l=>{
    const div = document.createElement('div');
    div.className = 'list-item '+(l.id===activeListId?'active':'');
    div.innerHTML = `<span>${l.name} (${l.tasks.length})</span>`;
    div.onclick = ()=>{activeListId=l.id; renderAll(); save();}
    const delBtn = document.createElement('button');
    delBtn.textContent='Delete';
    delBtn.className='btn btn-danger';
    delBtn.onclick=(e)=>{e.stopPropagation(); if(confirm('Delete this list?')){lists=lists.filter(x=>x.id!==l.id); if(activeListId===l.id) activeListId=lists[0]?.id||''; renderAll(); save();}};
    div.appendChild(delBtn);
    listsContainer.appendChild(div);
  });
}

function renderTasks() {
  const activeList = lists.find(l=>l.id===activeListId);
  activeListTitle.textContent = activeList?.name || '';
  let tasks = activeList?.tasks || [];
  const filterVal = filterTasks.value;
  const searchVal = searchTasks.value.toLowerCase();
  tasks = tasks.filter(t=>{
    if(filterVal==='active' && t.completed) return false;
    if(filterVal==='completed' && !t.completed) return false;
    if(searchVal && !t.text.toLowerCase().includes(searchVal)) return false;
    return true;
  });
  tasks = sortTasks(tasks);
  tasksContainer.innerHTML = '';
  tasks.forEach(t=>{
    const li = document.createElement('li');
    li.className='task'+(t.completed?' completed':'');
    li.innerHTML = `<div class="task-info"><div class="text">${t.text}</div><div class="task-due">${t.due?'Due: '+new Date(t.due).toLocaleString():'No due date'}</div></div>`;
    const actions = document.createElement('div');
    actions.className='flex';
    const editBtn = document.createElement('button');
    editBtn.textContent='Edit'; editBtn.className='btn btn-primary';
    editBtn.onclick=()=>{editingTask=t; editTaskText.value=t.text; editTaskDue.value=t.due||''; editTaskCompleted.checked=t.completed; editModal.classList.add('active');};
    const delBtn = document.createElement('button');
    delBtn.textContent='Delete'; delBtn.className='btn btn-danger';
    delBtn.onclick=()=>{if(confirm('Delete this task?')){activeList.tasks=activeList.tasks.filter(x=>x.id!==t.id); renderTasks(); save();}};
    actions.appendChild(editBtn); actions.appendChild(delBtn);
    li.appendChild(actions);
    li.querySelector('.task-info').insertAdjacentHTML('afterbegin', `<input type="checkbox"${t.completed?' checked':''} style="margin-right:6px;">`);
    li.querySelector('input[type="checkbox"]').onchange=()=>{t.completed=!t.completed; renderTasks(); save();}
    tasksContainer.appendChild(li);
  });
}

function renderAll(){ renderLists(); renderTasks(); }

createListBtn.onclick = ()=>{
  const name = newListNameInput.value.trim(); if(!name) return;
  const newL = {id:uid('list'), name, tasks:[]}; lists.push(newL); activeListId=newL.id; newListNameInput.value=''; renderAll(); save();
};

addTaskBtn.onclick = ()=>{
  const text = taskTextInput.value.trim(); if(!text) return;
  const activeList = lists.find(l=>l.id===activeListId);
  activeList.tasks.push({id:uid('task'), text, completed:false, due:taskDueInput.value||null, createdAt:new Date().toISOString()});
  taskTextInput.value=''; taskDueInput.value='';
  renderTasks(); save();
};

searchTasks.oninput = renderTasks;
filterTasks.onchange = renderTasks;

cancelEditBtn.onclick = ()=>{editModal.classList.remove('active'); editingTask=null;};
saveEditBtn.onclick = ()=>{
  if(!editingTask) return;
  editingTask.text = editTaskText.value.trim();
  editingTask.due = editTaskDue.value||null;
  editingTask.completed = editTaskCompleted.checked;
  editModal.classList.remove('active'); editingTask=null;
  renderTasks(); save();
};

renderAll();
