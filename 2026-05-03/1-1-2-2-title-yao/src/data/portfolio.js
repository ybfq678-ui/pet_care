export const roles = ["UI Designer", "Product Thinker", "AIGC Creator", "Visual Storyteller"];

export const featuredSlides = Array.from({ length: 6 }, (_, index) => ({
  id: `featured-${index + 1}`,
  title: ["运动增长系统", "旅行产品改版", "品牌视觉升级", "打卡活动玩法", "AIGC 影像实验", "移动端体验优化"][index],
  src: `/assets/images/featured-${index + 1}.jpg`,
  alt: `YAO 作品集精选项目 ${index + 1}`,
}));

export const selectedWorks = [
  {
    id: "operation-growth",
    label: "Operation",
    title: "21 天运动打卡挑战",
    description: "围绕目标设定、任务反馈、榜单激励与活动传播设计完整增长玩法。",
    src: "/assets/images/featured-1.jpg",
    span: "large",
  },
  {
    id: "travel-ui",
    label: "UI",
    title: "伴游 App 体验改版",
    description: "重塑首页路径、订单转化与核心内容卡片，让移动端流程更轻、更清晰。",
    src: "/assets/images/featured-2.jpg",
    span: "small",
  },
  {
    id: "brand-upgrade",
    label: "Brand",
    title: "勇记打边炉品牌升级",
    description: "从品牌识别、线上物料到门店传播，统一年轻化视觉语言。",
    src: "/assets/images/featured-3.jpg",
    span: "small",
  },
  {
    id: "aigc-motion",
    label: "AIGC",
    title: "短视频视觉实验",
    description: "结合 AI 生成、镜头脚本与动态包装，探索低成本内容生产流程。",
    src: "/assets/images/featured-4.jpg",
    span: "large",
  },
];

export const projects = [
  {
    id: "operation",
    label: "Operation",
    title: "运营项目",
    description: "活动玩法、用户增长、任务体系与社群传播的项目入口。",
  },
  {
    id: "ui",
    label: "UI",
    title: "UI 项目",
    description: "产品体验改版、移动端界面系统、交互路径与设计规范沉淀。",
  },
  {
    id: "aigc",
    label: "AIGC",
    title: "AIGC 短视频创作",
    description: "AI 影像、短视频创意、脚本分镜与内容生成工作流探索。",
  },
];

export const journalEntries = [
  {
    id: "systems",
    title: "从活动玩法到体验系统",
    date: "2026.05",
    readTime: "4 min",
    src: "/assets/images/featured-5.jpg",
  },
  {
    id: "mobile-flow",
    title: "移动端改版里的信息层级",
    date: "2026.04",
    readTime: "5 min",
    src: "/assets/images/featured-2.jpg",
  },
  {
    id: "brand",
    title: "品牌升级需要可执行的视觉规则",
    date: "2026.03",
    readTime: "3 min",
    src: "/assets/images/featured-3.jpg",
  },
  {
    id: "aigc",
    title: "AIGC 如何进入设计日常",
    date: "2026.02",
    readTime: "6 min",
    src: "/assets/images/featured-6.jpg",
  },
];

export const galleryItems = Array.from({ length: 12 }, (_, index) => ({
  id: `gallery-${index + 1}`,
  title: `其余作品 ${index + 1}`,
  src: `/assets/images/gallery-${index + 1}.jpg`,
  alt: `YAO 其余作品 ${index + 1}`,
  aspect: [0.78, 1.25, 0.92, 1.42, 1.05, 0.68][index % 6],
}));

export const explorationItems = Array.from({ length: 6 }, (_, index) => ({
  id: `exploration-${index + 1}`,
  title: ["界面切片", "活动主视觉", "影像构图", "品牌符号", "动效节奏", "内容实验"][index],
  src: `/assets/images/gallery-${index + 1}.jpg`,
  rotation: [-5, 4, -2, 6, -7, 3][index],
}));

export const stats = [
  { id: "experience", value: "7+", label: "Years Experience" },
  { id: "projects", value: "40+", label: "Projects Delivered" },
  { id: "systems", value: "12+", label: "Design Systems" },
];

export const contact = {
  phone: "手机号待填充",
  email: "hello@yaodesign.com",
  qrcode: "/assets/qrcode/wechat.png",
  socials: ["Instagram", "Twitter", "Dribbble", "GitHub"],
};
