// 1. Исходные данные (эталон — мы его никогда не меняем)
const rawData = {
  nodes: [
    { id: "c1", name: "nginx-gateway", status: "warning" },
    { id: "c2", name: "backend-api", status: "dead" },
    { id: "c3", name: "old-db", status: "active" },
    { id: "c4", name: "auth-service", status: "active" },
    { id: "c5", name: "old-cache", status: "dead" },
    { id: "c6", name: "iobro", status: "active" },
    { id: "c7", name: "oldbro", status: "warning" }
  ],
  links: [
    { source: "c1", target: "c2", traffic: 500 },
    { source: "c2", target: "c3", traffic: 0 },
    { source: "c1", target: "c4", traffic: 120 },
    { source: "c3", target: "c5", traffic: 0 },
    { source: "c5", target: "c6", traffic: 120 },
    { source: "c6", target: "c7", traffic: 0 }
  ]
};

// 2. Находим нужные элементы из HTML по их id
const graphBox = document.getElementById('graph');
const filterBtn = document.getElementById('filter-btn');
const counter = document.getElementById('counter');
const count = document.getElementById('count');
const linksbtn = document.getElementById('links-btn');
const trafbtn = document.getElementById('traf-btn');

// 3. Создаём сам граф и задаём правила покраски
const Graph = new ForceGraph(graphBox)
  .backgroundColor('#101020')
  .nodeLabel(node =>`<span class="node-tooltip status-${node.status}">${node.status}</span>`)
  .nodeRelSize(6)
  .nodeColor(node => {
    if (node.status === 'dead') {
      return '#808080';
    }
    else if (node.status==="warning"){
      return'#ff7b23'
    }
    return '#4ade80';
  })
  .linkColor(() => '#64748b')
  .linkLabel(link =>`Трафик: ${link.traffic}`)
  .linkWidth(link =>{
    if (link.traffic===0){
      return 1;
    }
    if (0<link.traffic && link.traffic<300){
      return 3;
    }
    if (300<link.traffic){
      return 5;
    }
  })

// 4. Состояние фильтра: включён ли режим «только мёртвые»
let onlyDead = false;
let notSvazi=false;
let trafic=false;


// 5. Функция, которая пересчитывает данные и обновляет экран
function renderGraph() {
  let visibleNodes = rawData.nodes;

  if (onlyDead === true) {
    visibleNodes = rawData.nodes.filter(node => node.status === 'dead' || node.status=='warning');
  }
  
  // Оставляем только те связи, у которых оба конца сейчас видны на экране
  const visibleIds = visibleNodes.map(node => node.id);
  let visibleLinks = rawData.links.filter(link => {
    return visibleIds.includes(link.source) && visibleIds.includes(link.target);
  });
  if(notSvazi===true){
    visibleLinks=[];
  }
  if (trafic === true) {
    visibleLinks = rawData.links.filter(link => link.traffic >0);
  }
  

  // Отдаём в граф копию данных, чтобы библиотека не испортила rawData
  Graph.graphData(structuredClone({
    nodes: visibleNodes,
    links: visibleLinks
  }));

  // Обновляем цифру в счётчике внутри HTML
  counter.textContent = visibleNodes.length;
  count.textContent=visibleLinks.length;
}

trafbtn.addEventListener('click', () => {
  trafic = !trafic; // Переключаем true <-> false
  trafbtn.classList.toggle('active');
  if (trafic === true) {
    trafbtn.textContent = 'Все связи';
  } else {
    trafbtn.textContent = 'Только с трафиком';
  }
  renderGraph();
});

linksbtn.addEventListener('click', () => {
  notSvazi = !notSvazi; // Переключаем true <-> false
  linksbtn.classList.toggle('active');
  if (notSvazi === true) {
    linksbtn.textContent = 'Показать связи';
  } else {
    linksbtn.textContent = 'Скрыть связи';
  }
  renderGraph();
});


// 6. Вешаем реакцию на клик по кнопке
filterBtn.addEventListener('click', () => {
  onlyDead = !onlyDead; // Переключаем true <-> false
  filterBtn.classList.toggle('active');
  if (onlyDead === true) {
    filterBtn.textContent = 'Показать все';
  } else {
    filterBtn.textContent = 'Только проблемные';
  }

  renderGraph();
});

// 7. Запускаем первую отрисовку при открытии страницы
renderGraph();
