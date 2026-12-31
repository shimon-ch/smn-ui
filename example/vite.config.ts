import { defineConfig } from "vite-plus";

// どこに置いても開けるように、相対パスで出す
export default defineConfig({ base: "./", build: { modulePreload: false } });
