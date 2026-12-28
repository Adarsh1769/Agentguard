"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ALLOWED_TRANSITIONS = exports.LIFECYCLE_ORDER = void 0;
exports.isValidTransition = isValidTransition;
exports.getParam = getParam;
exports.getQueryString = getQueryString;
exports.LIFECYCLE_ORDER = [
    'Draft',
    'Testing',
    'Live',
    'Retired',
];
exports.ALLOWED_TRANSITIONS = {
    Draft: ['Testing'],
    Testing: ['Live'],
    Live: ['Retired'],
    Retired: [],
};
function isValidTransition(from, to) {
    return exports.ALLOWED_TRANSITIONS[from].includes(to);
}
function getParam(value) {
    if (Array.isArray(value))
        return value[0] ?? '';
    return value ?? '';
}
function getQueryString(value) {
    if (typeof value === 'string')
        return value.trim();
    if (Array.isArray(value) && typeof value[0] === 'string')
        return value[0].trim();
    return '';
}
//# sourceMappingURL=lifecycle.js.map