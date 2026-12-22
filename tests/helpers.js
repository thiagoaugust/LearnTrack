// Loads the engine modules (everything except UI/boot) into a sandbox for unit tests.
const path = require('path');
const { ROOT, examFiles, readExamFile } = require('../tools/exam-files.js');

function loadApp() {
    const App = require('../tools/load-app.js').loadApp();
    App.storage = App.createStorage(App.memoryBackend());
    return App;
}

function examFixture(file) {
    return examFiles().find(candidate => path.basename(candidate) === file) || path.join(ROOT, file);
}

function loadExamFile(file) { return readExamFile(examFixture(file)); }

module.exports = { loadApp, loadExamFile, examFixture };
