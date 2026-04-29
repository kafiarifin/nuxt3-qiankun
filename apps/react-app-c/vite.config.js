import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import qiankun from "vite-plugin-qiankun";
export default defineConfig({
    plugins: [react({ fastRefresh: false }), qiankun("react-app-c", { useDevMode: true })],
    server: {
        port: 3103,
        cors: true,
        origin: "http://localhost:3103",
        headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS"
        }
    }
});
