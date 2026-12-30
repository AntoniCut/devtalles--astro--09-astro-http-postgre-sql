/*
    *  --------------------------------------------------------  *
    *  -----  types.d.js  --  /src/interfaces/types.d.js  -----  *
    *  --------------------------------------------------------  *
 */

/**
 * Tipos de dominio del proyecto (JSDoc).
 * Añadir aquí `@typedef` compartidos.
 */

/**
 * @typedef {Object} SiteMeta
 * @property {string} title - Título del sitio.
 * @property {string} description - Descripción del sitio.
 */

/**
 * @typedef {Object} Person
 * @property {string} name - Nombre de la persona.
 * @property {number} age - Edad de la persona.
 */

/**
 * @typedef {Object} Client
 * @property {string} id - Identificador uuid del cliente.
 * @property {string} name - Nombre del cliente.
 * @property {number} age - Edad del cliente.
 * @property {boolean} isActive - Si el cliente está activo.
 */

/**
 * @typedef {Object} ClientInput
 * @property {string} name - Nombre del cliente.
 * @property {number} age - Edad del cliente.
 * @property {boolean} isActive - Si el cliente está activo.
 */

/**
 * @typedef {Object} ClientPatchInput
 * @property {string} [name] - Nombre del cliente.
 * @property {number} [age] - Edad del cliente.
 * @property {boolean} [isActive] - Si el cliente está activo.
 */

/**
 * @typedef {"GET" | "POST" | "PUT" | "PATCH" | "DELETE"} ApiHttpMethod
 */

/**
 * @typedef {"static" | "ssr"} ApiRenderMode
 */

/**
 * @typedef {Object} ApiRelatedLink
 * @property {string} label - Texto del enlace.
 * @property {string} path - Ruta del enlace.
 */

/**
 * @typedef {Object} ApiEndpoint
 * @property {ApiHttpMethod} method - Método HTTP del endpoint.
 * @property {string} path - Ruta del endpoint.
 * @property {string} title - Título del endpoint.
 * @property {string} description - Descripción del endpoint.
 * @property {ApiRenderMode} mode - Modo de renderizado.
 * @property {string} [bodyExample] - Ejemplo de body.
 * @property {ApiRelatedLink[]} [relatedLinks] - Enlaces relacionados.
 */

/**
 * @typedef {Object} ApiUseCase
 * @property {string} title - Título del caso de uso.
 * @property {string} description - Descripción del caso de uso.
 * @property {ApiEndpoint[]} endpoints - Endpoints del caso de uso.
 */

/**
 * @typedef {Object} ApiSection
 * @property {string} id - Identificador de la sección.
 * @property {string} title - Título de la sección.
 * @property {string} description - Descripción de la sección.
 * @property {ApiUseCase[]} useCases - Casos de uso de la sección.
 */

export {};
