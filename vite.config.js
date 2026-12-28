import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
    root: resolve(__dirname, "fronted"),

    build: {
        outDir: resolve(__dirname, "dist"),
        emptyOutDir: true,

        rollupOptions: {
            input: {
                index: resolve(__dirname, "fronted/index.html"),
                detection: resolve(__dirname, "fronted/detection.html"),
                scanning: resolve(__dirname, "fronted/scanning.html"),
                results: resolve(__dirname, "fronted/results.html")
            }
        }
    }
});