import gallery from './gallery.json';

const captions = [
  '窗外的楼群与车流', '围着热锅吃饭', '河边的木栈道', '河道两侧的住宅楼',
  '云层下的河岸', '水边的步道', '沿河的草地', '树下的红色小径', '秋天的林荫道',
  '傍晚的公路', '落日在楼群后面', '晚霞下的街口', '餐桌上的烧烤',
  '祥云杯比赛场馆', '场馆外的队伍展示墙', '参赛证', '比赛大厅', '傍晚的场馆外',
  '一盘烤串', '夜市街头', '灯笼下的小巷', '路边的菜摊', '炒粉摊前', '夜色里的小吃摊',
  '赛场里的队伍', '天黑后的街灯', '晚饭时的店门口', '桌上的两口锅', '围桌吃饭', '锅里的炖菜', '路上的桥塔',
];

const jilin = gallery.map(({ src }, index) => ({
  src: src.replace(/-\d+x\d+\.jpg$/, src.includes('1634477149502') ? '.jpg'
    : src.includes('1634477149628') ? '-rotated.jpg' : '-scaled.jpg'),
  thumb: src,
  alt: captions[index],
}));

function recap(file: string, alt: string) {
  const src = '/wp-content/uploads/2024/12/' + file;
  return { src, thumb: src, alt };
}

export const albums = [
  {
    place: '成都', date: '2024.05', title: '第一次在现场看 MSI',
    note: '第二次来成都，和两个舍友一起看比赛。吃饱饭走在路上，觉得人生这样就很完美了。',
    photos: [
      recap('1735451820-IMG_20240516_202419-scaled.jpg', 'MSI 现场的红色舞台'),
      recap('1735451818-IMG_20240516_140941-scaled.jpg', '场馆入口与赛事海报'),
      recap('1735451823-IMG_20240518_132136.jpg', '成都的一桌饭菜'),
    ],
  },
  {
    place: '无锡 · 苏州', date: '2024.04', title: '河边走走，去吃碗面',
    note: '每到一个城市，我都喜欢先找好吃的。这一趟是无锡的小笼包和苏州的面。',
    photos: [
      recap('1735451782-IMG_20240405_123505-scaled.jpg', '春日河边的白墙和屋瓦'),
      recap('1735451785-IMG_20240408_111059.jpg', '一碗汤面'),
      recap('1735451786-mmexport1712546594691.jpg', '面馆里的小菜和拌面'),
    ],
  },
  {
    place: '吉林 · 祥云杯', date: '2021.10', title: '赛场之外的秋天',
    note: '从河边的步道到比赛大厅，再到亮起灯的夜市。这一趟，镜头里留下了不少晚霞和饭桌。',
    photos: [jilin[10], ...jilin.filter((_, index) => index !== 10)],
  },
];
