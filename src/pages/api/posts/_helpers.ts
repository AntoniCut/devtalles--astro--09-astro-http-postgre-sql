/*
    *  ---------------------------------------------------------------  *
    *  -----  _helpers.ts  --  /src/pages/api/posts/_helpers.ts  -----  *
    *  ---------------------------------------------------------------  *
 */

import type { CollectionEntry } from "astro:content";
import { getEntry } from "astro:content";


/** - `cabeceras json para respuestas de la api` */
const JSON_HEADERS = {
    "Content-Type": "application/json",
};

/**
 * -----------------------------------
 * -----  `isJsonObject(value)`  -----
 * -----------------------------------
 * - Comprueba si el valor es un objeto json plano.
 */
const isJsonObject = (value: unknown): value is Record<string, unknown> => {
    return typeof value === "object" && value !== null && !Array.isArray(value);
};

/**
 * ------------------------------------------
 * -----  `jsonResponse(data, status)`  -----
 * ------------------------------------------
 * - Devuelve una respuesta json con el status indicado.
 */
export const jsonResponse = (data: unknown, status = 200): Response => {
    return new Response(JSON.stringify(data), {
        status,
        headers: JSON_HEADERS,
    });
};

/**
 * ----------------------------------------------
 * -----  `errorResponse(message, status)`  -----
 * ----------------------------------------------
 * - Devuelve una respuesta json de error.
 */
export const errorResponse = (message: string, status: number): Response => {
    return jsonResponse({ error: message }, status);
};

/**
 * --------------------------------------
 * -----  `parseJsonBody(request)`  -----
 * --------------------------------------
 * `@async`
 * - Parsea el body json del request o devuelve un error 400.
 */
export const parseJsonBody = async (
    request: Request,
): Promise<Record<string, unknown> | Response> => {
    try {
        /** - `body del request` */
        const body: unknown = await request.json();

        //  -----  si el body no es un objeto json plano, devolver un error 400  -----
        if (!isJsonObject(body)) {
            return errorResponse("Invalid JSON body", 400);
        }

        return body;
    } catch {
        //  -----  si hay un error al parsear el body, devolver un error 400  -----
        return errorResponse("Invalid JSON body", 400);
    }
};

/**
 * -----------------------------------
 * -----  `getPostBySlug(slug)`  -----
 * -----------------------------------
 * `@async`
 * - Obtiene un post por slug o devuelve una respuesta de error.
 */
export const getPostBySlug = async (
    slug: string | undefined,
): Promise<CollectionEntry<"blog"> | Response> => {
    //  -----  si el slug no es definido, devolver un error 400  -----
    if (slug === undefined) {
        return errorResponse("Slug is required", 400);
    }

    /** - `obtener el post por slug` */
    const post = await getEntry("blog", slug);

    //  -----  si el post no existe, devolver un error 404  -----
    if (!post) {
        return errorResponse(`Post "${slug}" not found`, 404);
    }

    //  -----  devolver el post  -----
    return post;
};
