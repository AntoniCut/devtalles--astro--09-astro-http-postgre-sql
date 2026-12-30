/*
    *  ----------------------------------------------------------  *
    *  -----  global.d.ts  --  /src/interfaces/global.d.ts  -----  *
    *  ----------------------------------------------------------  *
 */

/**
 * Tipos DOM / globales extendidos del proyecto.
 * Declarar aquí APIs o elementos no cubiertos por lib.dom.
 */

interface Window {

    /** - `indica si el listener de tema en after-swap ya está registrado` */
    __themeSwapBound?: boolean;
}
