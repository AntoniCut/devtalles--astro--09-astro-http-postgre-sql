/*
    *  ---------------------------------------------------------  *
    *  -----  [id].ts  --  /src/pages/api/clients/[id].ts  -----  *
    *  ---------------------------------------------------------  *
 */

import type { APIRoute } from "astro";
import {
    deleteClient,
    getClientById,
    parseClientId,
    parseClientInput,
    parseClientPatchInput,
    patchClient,
    replaceClient,
} from "@/src/pages/api/clients/_helpers";
import { jsonResponse, parseJsonBody } from "@/src/pages/api/posts/_helpers";


/** - `modo ssr: el cliente se resuelve en el servidor en cada request` */
export const prerender = false;

/**
 * -------------------------------
 * -----  `GET({ params })`  -----
 * -------------------------------
 * - Devuelve un cliente concreto por id.
 */
export const GET: APIRoute = async ({ params }) => {
    /** - `uuid del cliente` */
    const clientId = parseClientId(params.id);

    //  -----  si el id del cliente no es válido, devolver un error 400  -----
    if (clientId instanceof Response) {
        //  -----  devolver el error del id  -----
        return clientId;
    }

    /** - `obtener el cliente por id` */
    const client = await getClientById(clientId);

    //  -----  si el cliente no existe, devolver un error 404  -----
    if (client instanceof Response) {
        //  -----  devolver el error del cliente  -----
        return client;
    }

    //  -----  devolver el cliente  -----
    return jsonResponse(client);
};

/**
 * ----------------------------------------
 * -----  `PUT({ params, request })`  -----
 * ----------------------------------------
 * - Reemplaza por completo los datos de un cliente.
 */
export const PUT: APIRoute = async ({ params, request }) => {
    /** - `parsear el id del cliente` */
    const clientId = parseClientId(params.id);

    //  -----  si el id del cliente no es válido, devolver un error 400  -----
    if (clientId instanceof Response) {
        //  -----  devolver el error del id  -----
        return clientId;
    }

    /** - `parsear el body de la request` */
    const body = await parseJsonBody(request);

    //  -----  si el body no es válido, devolver un error 400  -----
    if (body instanceof Response) {
        //  -----  devolver el error del body  -----
        return body;
    }

    /** - `parsear los datos del cliente` */
    const input = parseClientInput(body);

    //  -----  si los datos del cliente no son válidos, devolver un error 400  -----
    if (input instanceof Response) {
        //  -----  devolver el error de validación  -----
        return input;
    }

    /** - `reemplazar el cliente` */
    const updated = await replaceClient(clientId, input);

    //  -----  si el cliente no existe, devolver un error 404  -----
    if (updated instanceof Response) {
        //  -----  devolver el error del cliente  -----
        return updated;
    }

    //  -----  devolver el cliente reemplazado  -----
    return jsonResponse(updated);
};

/**
 * ------------------------------------------
 * -----  `PATCH({ params, request })`  -----
 * ------------------------------------------
 * - Actualiza parcialmente los datos de un cliente.
 */
export const PATCH: APIRoute = async ({ params, request }) => {
    /** - `parsear el id del cliente` */
    const clientId = parseClientId(params.id);

    //  -----  si el id del cliente no es válido, devolver un error 400  -----
    if (clientId instanceof Response) {
        //  -----  devolver el error del id  -----
        return clientId;
    }

    /** - `parsear el body de la request` */
    const body = await parseJsonBody(request);

    //  -----  si el body no es válido, devolver un error 400  -----
    if (body instanceof Response) {
        //  -----  devolver el error del body  -----
        return body;
    }

    /** - `parsear los datos del cliente` */
    const patch = parseClientPatchInput(body);

    //  -----  si los datos del cliente no son válidos, devolver un error 400  -----
    if (patch instanceof Response) {
        //  -----  devolver el error de validación  -----
        return patch;
    }

    /** - `actualizar el cliente` */
    const updated = await patchClient(clientId, patch);

    //  -----  si el cliente no existe, devolver un error 404  -----
    if (updated instanceof Response) {
        //  -----  devolver el error del cliente  -----
        return updated;
    }

    //  -----  devolver el cliente actualizado  -----
    return jsonResponse(updated);
};

/**
 * ----------------------------------
 * -----  `DELETE({ params })`  -----
 * ----------------------------------
 * - Elimina un cliente por id.
 */
export const DELETE: APIRoute = async ({ params }) => {
    /** - `parsear el id del cliente` */
    const clientId = parseClientId(params.id);

    //  -----  si el id del cliente no es válido, devolver un error 400  -----
    if (clientId instanceof Response) {
        //  -----  devolver el error del id  -----
        return clientId;
    }

    /** - `eliminar el cliente` */
    const deleted = await deleteClient(clientId);

    //  -----  si el cliente no existe, devolver un error 404  -----
    if (deleted instanceof Response) {
        //  -----  devolver el error del cliente  -----
        return deleted;
    }

    //  -----  confirmar el borrado  -----
    return jsonResponse({
        method: "DELETE",
        id: clientId,
        message: `Client "${clientId}" deleted`,
    });
};
