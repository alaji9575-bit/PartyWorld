import "@babylonjs/core/Debug/debugLayer";
import { Engine, Scene, ArcRotateCamera, HemisphericLight, Vector3, Color4, MeshBuilder, StandardMaterial, Color3 } from "@babylonjs/core";
import "./style.css";

const message = document.querySelector<HTMLParagraphElement>("#message");
const createButton = document.querySelector<HTMLButtonElement>("#create-room");
const joinButton = document.querySelector<HTMLButtonElement>("#join-room");

createButton?.addEventListener("click", () => {
  if (message) message.textContent = "إنشاء الغرف الجماعية سيكون ضمن المرحلة التالية.";
});
joinButton?.addEventListener("click", () => {
  if (message) message.textContent = "سيظهر هنا إدخال رمز الغرفة عند بناء نظام الاتصال.";
});

// Babylon.js scene foundation. The full board, characters and networking are later milestones.
const canvas = document.createElement("canvas");
canvas.id = "world-canvas";
canvas.setAttribute("aria-label", "مشهد تجريبي ثلاثي الأبعاد لعالم PartyWorld");
const preview = document.querySelector<HTMLElement>(".preview-card");
if (preview) {
  preview.prepend(canvas);
  const engine = new Engine(canvas, true, { preserveDrawingBuffer: true, stencil: true, adaptToDeviceRatio: true });
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0, 0, 0, 0);
  const camera = new ArcRotateCamera("camera", -Math.PI / 2.25, Math.PI / 2.8, 8, new Vector3(0, 0.7, 0), scene);
  camera.attachControl(canvas, true);
  camera.lowerRadiusLimit = 6;
  camera.upperRadiusLimit = 10;
  camera.wheelPrecision = 80;
  new HemisphericLight("ambient", new Vector3(0, 1, 0), scene).intensity = 0.9;
  const ground = MeshBuilder.CreateCylinder("island", { diameter: 5.6, height: 0.65, tessellation: 8 }, scene);
  const groundMat = new StandardMaterial("islandMat", scene);
  groundMat.diffuseColor = new Color3(0.18, 0.62, 0.48);
  groundMat.specularColor = new Color3(0.08, 0.1, 0.12);
  ground.material = groundMat;
  const top = MeshBuilder.CreateCylinder("islandTop", { diameter: 5.45, height: 0.12, tessellation: 8 }, scene);
  top.position.y = 0.37;
  const topMat = new StandardMaterial("topMat", scene);
  topMat.diffuseColor = new Color3(0.42, 0.76, 0.46);
  top.material = topMat;
  const crystal = MeshBuilder.CreatePolyhedron("crystal", { type: 1, size: 0.8 }, scene);
  crystal.position.set(0, 1.05, 0);
  const crystalMat = new StandardMaterial("crystalMat", scene);
  crystalMat.diffuseColor = new Color3(1, 0.72, 0.25);
  crystalMat.emissiveColor = new Color3(0.18, 0.1, 0.02);
  crystal.material = crystalMat;
  engine.runRenderLoop(() => { crystal.rotation.y += 0.008; scene.render(); });
  window.addEventListener("resize", () => engine.resize());
}