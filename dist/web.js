#!/usr/bin/env node
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
exports.runServer = runServer;
const express_1 = __importDefault(require("express"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const LLMProgram_1 = require("./LLMProgram");
function loadProgramsFromDirectory(directory) {
    const programs = new Map();
    if (!fs_1.default.existsSync(directory)) {
        throw new Error(`Directory ${directory} does not exist`);
    }
    const dirPath = path_1.default.resolve(directory);
    const files = fs_1.default.readdirSync(dirPath);
    for (const file of files) {
        if (file.endsWith('.yaml') || file.endsWith('.yml')) {
            try {
                const programPath = path_1.default.join(dirPath, file);
                const programName = path_1.default.basename(file, path_1.default.extname(file));
                const program = new LLMProgram_1.LLMProgram(programPath);
                programs.set(programName, program);
            }
            catch (error) {
                console.warn(`Warning: Could not load program from ${file}: ${error.message}`);
            }
        }
    }
    return programs;
}
function createApp(programsDirectory = 'examples') {
    const app = (0, express_1.default)();
    app.use(express_1.default.json());
    // Load programs
    let programs;
    try {
        programs = loadProgramsFromDirectory(programsDirectory);
    }
    catch (error) {
        console.error(`Error loading programs: ${error.message}`);
        programs = new Map();
    }
    // Root endpoint
    app.get('/', (req, res) => {
        res.json({
            message: 'LLM Program API',
            programs: Array.from(programs.keys()),
            docs: '/docs',
            openapi: '/openapi.json'
        });
    });
    // List all available programs
    app.get('/programs', (req, res) => {
        const programInfos = [];
        for (const [name, program] of programs) {
            try {
                // In a real implementation, we would access the config properly
                programInfos.push({
                    name,
                    description: 'Description not available',
                    version: '1.0.0'
                });
            }
            catch (error) {
                programInfos.push({ name });
            }
        }
        res.json(programInfos);
    });
    // Get detailed information about a specific program
    app.get('/programs/:programName', (req, res) => {
        const { programName } = req.params;
        if (!programs.has(programName)) {
            return res.status(404).json({ error: 'Program not found' });
        }
        // In a real implementation, we would return the actual program config
        res.json({ message: `Program ${programName} info would be returned here` });
    });
    // Run a specific program
    app.post('/programs/:programName/run', async (req, res) => {
        const { programName } = req.params;
        const programRequest = req.body;
        if (!programs.has(programName)) {
            return res.status(404).json({ error: 'Program not found' });
        }
        const program = programs.get(programName);
        const inputs = programRequest.inputs || {};
        try {
            const result = await program.call(inputs);
            const response = { result };
            res.json(response);
        }
        catch (error) {
            res.status(500).json({ error: `Error running program: ${error.message}` });
        }
    });
    // Analytics endpoints would go here
    app.get('/analytics/llm-calls', (req, res) => {
        res.json({ message: 'LLM call stats would be returned here' });
    });
    app.get('/analytics/program-usage', (req, res) => {
        res.json({ message: 'Program usage stats would be returned here' });
    });
    app.get('/analytics/token-usage', (req, res) => {
        res.json({ message: 'Token usage stats would be returned here' });
    });
    return app;
}
function runServer(programsDirectory = 'examples', host = '127.0.0.1', port = 8000) {
    const app = createApp(programsDirectory);
    app.listen(port, host, () => {
        console.log(`LLM Program API server running at http://${host}:${port}/`);
    });
}
// If run directly
if (require.main === module) {
    const args = process.argv.slice(2);
    let directory = 'examples';
    let host = '127.0.0.1';
    let port = 8000;
    for (let i = 0; i < args.length; i++) {
        if (args[i] === '--directory' || args[i] === '-d') {
            directory = args[i + 1];
            i++;
        }
        else if (args[i] === '--host') {
            host = args[i + 1];
            i++;
        }
        else if (args[i] === '--port') {
            port = parseInt(args[i + 1], 10);
            i++;
        }
    }
    runServer(directory, host, port);
}
//# sourceMappingURL=web.js.map