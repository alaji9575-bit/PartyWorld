import {
  ArcRotateCamera, Color3, Color4, DirectionalLight, Engine, HemisphericLight,
  Mesh, MeshBuilder, Scene, ShadowGenerator, StandardMaterial, Vector3, VertexData
} from "@babylonjs/core";
import "./style.css";

const message = document.querySelector<HTMLParagraphElement>("#message");
const createButton = document.querySelector<HTMLButtonElement>("#create-room");
const joinButton = document.querySelector<HTMLButtonElement>("#join-room");

createButton?.addEventListener("click", () => {
  if (message) message.textContent = "سيكون إنشاء الغرف وربط اللاعبين بالهواتف في مرحلة نظام اللعب الجماعي.";
});
joinButton?.addEventListener("click", () => {
  if (message) message.textContent = "سيُضاف رمز الغرفة وQR Code عند تنفيذ نظام الاتصال.";
});

const canvas = document.createElement("canvas");
canvas.id = "world-canvas";
canvas.setAttribute("aria-label", "جزيرة الكنز ثلاثية الأبعاد في PartyWorld");
const preview = document.querySelector<HTMLElement>(".preview-card");

if (preview) {
  preview.prepend(canvas);
  const engine = new Engine(canvas, true, {
    preserveDrawingBuffer: false,
    stencil: true,
    adaptToDeviceRatio: true,
    powerPreference: "high-performance"
  });
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0.035, 0.075, 0.13, 1);
  scene.ambientColor = new Color3(0.22, 0.25, 0.28);

  const camera = new ArcRotateCamera(
    "treasure-island-camera", -Math.PI / 2.35, Math.PI / 3.05, 17,
    new Vector3(0, 0.65, 0), scene
  );
  camera.attachControl(canvas, true);
  camera.lowerRadiusLimit = 12;
  camera.upperRadiusLimit = 22;
  camera.lowerBetaLimit = 0.72;
  camera.upperBetaLimit = 1.35;
  camera.panningSensibility = 0;
  camera.wheelPrecision = 65;
  camera.inertia = 0.82;

  const skyLight = new HemisphericLight("sky-fill", new Vector3(0, 1, 0), scene);
  skyLight.intensity = 0.82;
  skyLight.diffuse = new Color3(0.72, 0.83, 1);
  skyLight.groundColor = new Color3(0.19, 0.25, 0.31);

  const sun = new DirectionalLight("late-afternoon-sun", new Vector3(-0.55, -1, 0.35), scene);
  sun.position = new Vector3(10, 15, -8);
  sun.intensity = 1.25;

  const shadows = new ShadowGenerator(1024, sun);
  shadows.useBlurExponentialShadowMap = true;
  shadows.blurKernel = 18;

  function material(name: string, color: Color3, roughness = 0.9): StandardMaterial {
    const mat = new StandardMaterial(name, scene);
    mat.diffuseColor = color;
    mat.specularColor = new Color3(1 - roughness, 1 - roughness, 1 - roughness);
    return mat;
  }

  const waterMat = material("deep-tropical-water", new Color3(0.025, 0.29, 0.43), 0.25);
  waterMat.alpha = 0.96;
  const water = MeshBuilder.CreateGround("ocean", { width: 200, height: 200, subdivisions: 2 }, scene);
  water.position.y = -0.72;
  water.material = waterMat;

  const rockMat = material("dark-island-rock", new Color3(0.22, 0.25, 0.25));
  const rockBase = MeshBuilder.CreateCylinder("island-rock-base", {
    diameter: 13.1, height: 1.05, tessellation: 64
  }, scene);
  rockBase.position.y = -0.18;
  rockBase.material = rockMat;
  rockBase.receiveShadows = true;

  const sandMat = material("warm-beach-sand", new Color3(0.88, 0.69, 0.39));
  const beach = MeshBuilder.CreateDisc("beach-ring", { radius: 6.55, tessellation: 96 }, scene);
  beach.rotation.x = Math.PI / 2;
  beach.position.y = 0.36;
  beach.material = sandMat;
  beach.receiveShadows = true;

  const grassMat = material("lush-island-grass", new Color3(0.23, 0.52, 0.29));
  const grass = MeshBuilder.CreateDisc("island-grass", { radius: 5.85, tessellation: 96 }, scene);
  grass.rotation.x = Math.PI / 2;
  grass.position.y = 0.405;
  grass.material = grassMat;
  grass.receiveShadows = true;

  // Gentle raised mounds make the island silhouette less like a flat platform.
  const hillMat = material("hill-grass", new Color3(0.28, 0.57, 0.31));
  const hillPositions = [
    new Vector3(-2.3, 0.5, -1.3), new Vector3(2.35, 0.43, -1.65),
    new Vector3(-1.2, 0.38, 2.25)
  ];
  hillPositions.forEach((p, i) => {
    const hill = MeshBuilder.CreateSphere("green-hill-" + i, {
      diameterX: i === 1 ? 3.2 : 2.7, diameterY: 1.15, diameterZ: 2.6, segments: 24
    }, scene);
    hill.position.copyFrom(p);
    hill.material = hillMat;
    hill.receiveShadows = true;
    shadows.addShadowCaster(hill);
  });

  const trunkMat = material("palm-trunk", new Color3(0.39, 0.22, 0.12));
  const leafMat = material("palm-leaves", new Color3(0.08, 0.34, 0.18));
  const leafTipMat = material("palm-leaf-light", new Color3(0.17, 0.48, 0.23));

  function addPalm(x: number, z: number, scale = 1, lean = 0.12): void {
    const trunk = MeshBuilder.CreateCylinder("palm-trunk", {
      height: 2.55 * scale, diameterTop: 0.17 * scale,
      diameterBottom: 0.34 * scale, tessellation: 10
    }, scene);
    trunk.position.set(x + lean, 1.65 * scale, z);
    trunk.rotation.z = -lean * 0.45;
    trunk.material = trunkMat;
    trunk.receiveShadows = true;
    shadows.addShadowCaster(trunk);

    for (let i = 0; i < 7; i++) {
      const angle = (Math.PI * 2 * i) / 7;
      const leaf = MeshBuilder.CreateSphere("palm-frond", {
        diameter: 1, segments: 10
      }, scene);
      leaf.scaling = new Vector3(0.19 * scale, 0.075 * scale, 1.38 * scale);
      leaf.position.set(
        x + lean + Math.cos(angle) * 0.68 * scale,
        2.85 * scale,
        z + Math.sin(angle) * 0.68 * scale
      );
      leaf.rotation.y = -angle;
      leaf.rotation.z = Math.cos(angle) * 0.32;
      leaf.material = i % 2 === 0 ? leafMat : leafTipMat;
      shadows.addShadowCaster(leaf);
    }
  }

  addPalm(-4.05, -2.35, 0.9, 0.25);
  addPalm(4.05, -2.65, 0.82, -0.2);
  addPalm(-4.25, 2.25, 0.78, 0.15);
  addPalm(3.8, 2.8, 0.92, -0.18);

  const stoneMat = material("path-stones", new Color3(0.62, 0.57, 0.43));
  const pathPoints = [
    [-0.2, 4.7], [0.1, 4.0], [0.55, 3.25], [0.95, 2.55],
    [1.0, 1.8], [0.55, 1.1], [0, 0.45]
  ];
  pathPoints.forEach(([x, z], i) => {
    const stone = MeshBuilder.CreateBox("stepping-stone-" + i, {
      width: 0.68, height: 0.13, depth: 0.52
    }, scene);
    stone.position.set(x, 0.49, z);
    stone.rotation.y = (i % 2 ? 0.18 : -0.12);
    stone.material = stoneMat;
    stone.receiveShadows = true;
  });

  const chestWood = material("treasure-chest-wood", new Color3(0.34, 0.14, 0.065));
  const goldMat = material("treasure-gold", new Color3(1, 0.63, 0.12), 0.35);
  goldMat.emissiveColor = new Color3(0.12, 0.055, 0.005);
  const chest = new Mesh("treasure-chest", scene);
  const chestBody = MeshBuilder.CreateBox("chest-body", { width: 1.45, height: 0.78, depth: 0.9 }, scene);
  chestBody.position.y = 0.95;
  chestBody.material = chestWood;
  chestBody.parent = chest;
  const chestLid = MeshBuilder.CreateBox("chest-lid", { width: 1.5, height: 0.24, depth: 0.96 }, scene);
  chestLid.position.y = 1.45;
  chestLid.material = goldMat;
  chestLid.parent = chest;
  const chestBand = MeshBuilder.CreateBox("chest-front-band", { width: 0.19, height: 0.82, depth: 0.98 }, scene);
  chestBand.position.set(0, 1.08, -0.015);
  chestBand.material = goldMat;
  chestBand.parent = chest;
  const lock = MeshBuilder.CreateSphere("chest-lock", { diameter: 0.23, segments: 12 }, scene);
  lock.position.set(0, 1.1, -0.53);
  lock.material = goldMat;
  lock.parent = chest;
  chest.position.set(0, 0, -0.65);
  chest.rotation.y = -0.22;
  chest.getChildMeshes().forEach(mesh => shadows.addShadowCaster(mesh));

  const coinMat = material("floating-coins", new Color3(1, 0.72, 0.12), 0.28);
  const coins: Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const coin = MeshBuilder.CreateCylinder("floating-coin-" + i, {
      height: 0.09, diameter: 0.42, tessellation: 24
    }, scene);
    coin.position.set(-2.1 + i * 1.02, 1.35 + (i % 2) * 0.22, 1.85 + Math.sin(i) * 0.25);
    coin.rotation.x = Math.PI / 2;
    coin.material = coinMat;
    coins.push(coin);
  }

  const rockAccent = material("shore-rocks", new Color3(0.31, 0.34, 0.32));
  [
    [-5.6, -0.6, 0.48], [5.55, 0.5, 0.55], [-3.8, 4.35, 0.38],
    [3.7, -4.45, 0.42], [0.1, -5.8, 0.35]
  ].forEach(([x, z, size], i) => {
    const rock = MeshBuilder.CreatePolyhedron("shore-rock-" + i, { type: 1, size }, scene);
    rock.position.set(x, 0.22, z);
    rock.material = rockAccent;
  });

  // A small warm beacon marks the island's treasure point.
  const beacon = new HemisphericLight("treasure-glow", new Vector3(0, 1, 0), scene);
  beacon.position = new Vector3(0, 2.2, -0.65);
  beacon.intensity = 0.28;
  beacon.diffuse = new Color3(1, 0.72, 0.32);

  let elapsed = 0;
  engine.runRenderLoop(() => {
    const dt = engine.getDeltaTime() / 1000;
    elapsed += dt;
    chest.rotation.y = -0.22 + Math.sin(elapsed * 0.45) * 0.035;
    coins.forEach((coin, i) => {
      coin.position.y = 1.35 + (i % 2) * 0.22 + Math.sin(elapsed * 1.6 + i) * 0.09;
      coin.rotation.y += dt * 1.1;
    });
    scene.render();
  });
  window.addEventListener("resize", () => engine.resize());
}
