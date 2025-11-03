const { jestConfig } = require('@salesforce/sfdx-lwc-jest/config');

const setupFilesAfterEnv = jestConfig.setupFilesAfterEnv || [];
setupFilesAfterEnv.push('<rootDir>/jest-sa11y-setup.js');

module.exports = {
    ...jestConfig,
    passWithNoTests: true,
    moduleNameMapper: {
        '^lightning/modal$': '<rootDir>/force-app/test/jest-mocks/lightning/modal/modal.js',
    },
    setupFilesAfterEnv,
    preset: '@lwc/jest-preset',
    moduleFileExtensions: ['js', 'html'],
    coveragePathIgnorePatterns: ['/node_modules/', '/force-app/main/default/lwc/dynamicContentRenderer/marked.esm.js'],
    coverageThreshold: {
        global: {
            branches: 96,
            functions: 100,
            lines: 98,
            statements: 98,
        },
    },
};
