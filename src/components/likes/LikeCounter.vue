<!--

    *  ------------------------------------------------------------------------  *
    *  -----  LikeCounter.vue  --  /src/components/likes/LikeCounter.vue  -----  *
    *  ------------------------------------------------------------------------  *
-->

<!--
    - Componente en Vue js para mostrar el contador de likes de un post
      y permitir incrementar el número de likes de un post.
-->



<template>

    <div class="like-counter">
        <div v-if="isLoading" class="like-counter__loading">Loading...</div>

        <button v-else-if="likeCount === 0" type="button" @click="likePost">
            Like this post
        </button>

        <button v-else type="button" @click="likePost">
            Like
            <span> {{ likeCount }} </span>
        </button>

        <p class="like-counter__clicks">Clicks: {{ likeClicks }}</p>
    </div>

</template>



<script lang="ts" setup>

    import { ref, watch } from "vue";
    import confetti from "canvas-confetti";
    import debounce from "@/src/lib/debounce";

    /**
     * -----------------------------------
     * -----  interface  -  `Props`  -----
     * -----------------------------------
     * - `props del contador de likes`
     */
    interface Props {
        /** - `id del post` */
        postId: string;
    }

    /** - `props del componente` */
    const props = defineProps<Props>();

    //*  -----  referencias reactivas  -----

    /** - `contador de likes` */
    const likeCount = ref(0);

    /** - `contador de clicks` */
    const likeClicks = ref(0);

    /** - `estado de carga` */
    const isLoading = ref(true);

    /**
     * --------------------------
     * -----  `likesUrl()`  -----
     * --------------------------
     * - Arma la URL del API de likes para el post actual.
     */
    const likesUrl = (): string => {

        /** - `base del sitio sin barra final` */
        const base = import.meta.env.BASE_URL.replace(/\/$/, "");

        //  -----  devolver la url de likes del post  -----
        return `${base}/api/posts/likes/${encodeURIComponent(props.postId)}`;
    };

    /**
     * -------------------------------------------------------
     * -----  `persistLikes = debounce(async () => {})`  -----
     * -------------------------------------------------------
     * - persiste likes con PUT al API (debounced)
     */
    const persistLikes = debounce(async () => {

        //  -----  si todavía carga o no hay clicks, salir  -----
        if (isLoading.value || likeClicks.value === 0) {
            //  -----  no persistir likes  -----
            return;
        }

        /** - `clicks acumulados a guardar` */
        const clicksToSave = likeClicks.value;

        //  -----  reiniciar el contador de clicks  -----
        likeClicks.value = 0;

        //  -----  intentar persistir los likes  -----
        try {
            /** - `respuesta del PUT que incrementa likes` */
            const resp = await fetch(likesUrl(), {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ likes: clicksToSave }),
            });

            //  -----  si el PUT falla, devolver los clicks y salir  -----
            if (!resp.ok) {
                //  -----  restaurar los clicks no persistidos  -----
                likeClicks.value += clicksToSave;

                //  -----  salir sin sincronizar el contador  -----
                return;
            }

            /** - `respuesta del GET que lee likes persistidos` */
            const likesResp = await fetch(likesUrl());

            //  -----  si el GET falla, dejar el contador local  -----
            if (!likesResp.ok) {
                //  -----  salir sin sincronizar el contador  -----
                return;
            }

            /** - `likes leídos después de persistir` */
            const data: unknown = await likesResp.json();

            //  -----  si la respuesta trae likes numéricos, sincronizar  -----
            if (
                typeof data === "object" &&
                data !== null &&
                "likes" in data &&
                typeof data.likes === "number"
            ) {
                //  -----  guardar los likes persistidos  -----
                likeCount.value = data.likes;
            }
        }

        //  -----  si la red falla, devolver los clicks  -----
        catch {
            //  -----  restaurar los clicks no persistidos  -----
            likeClicks.value += clicksToSave;
        }
    }, 500);

    //  -----  watcher para persistir los likes acumulados  -----
    watch(likeCount, () => {

        //  -----  persistir los likes acumulados  -----
        void persistLikes();
    });

    /**
     * ---------------------------
     * -----  `likePost()`  -----
     * ---------------------------
     * Incrementa el contador de likes en cliente y dispara persistencia.
     */
    const likePost = () => {

        //  -----  incrementar el contador visible  -----
        likeCount.value++;

        //  -----  incrementar los clicks pendientes  -----
        likeClicks.value++;

        //  -----  mostrar confetti  -----
        confetti({
            particleCount: 100,
            spread: 70,
            origin: {
                x: Math.random(),
                y: Math.random() - 0.2,
            },
        });
    };



    /**
     * ----------------------------------
     * -----  `getCurrentLikes()`  -----
     * ----------------------------------
     * `@async`
     * Obtiene el contador de likes actual desde el API.
     */
    const getCurrentLikes = async () => {

        /** - `respuesta del GET que lee likes` */
        const resp = await fetch(likesUrl());

        //  -----  si el GET falla, lanzar error  -----
        if (!resp.ok) {
            //  -----  lanzar el error de lectura  -----
            throw new Error("Failed to fetch likes");
        }

        /** - `likes leídos del API` */
        const data: unknown = await resp.json();

        //  -----  si la respuesta trae likes numéricos, guardarlos  -----
        if (
            typeof data === "object" &&
            data !== null &&
            "likes" in data &&
            typeof data.likes === "number"
        ) {
            //  -----  guardar los likes leídos  -----
            likeCount.value = data.likes;
        }
        //  -----  si la respuesta no trae likes, dejar el contador en cero  -----
        else {
            //  -----  dejar el contador en cero  -----
            likeCount.value = 0;
        }

        //  -----  marcar la carga como terminada  -----
        isLoading.value = false;
    };

    //  -----  leer los likes al montar el componente  -----
    void getCurrentLikes();

</script>



<style scoped>

    .like-counter {
        min-height: 5.75rem;
    }

    .like-counter__loading {
        display: flex;
        align-items: center;
        min-height: 2.75rem;
        font-size: 16px;
        line-height: 1.25;
    }

    .like-counter__clicks {
        margin: 0.5rem 0 0;
        font-size: 16px;
        line-height: 1.25;
    }

    button {
        width: 100%;
        background-color: #5e51bc;
        color: #fff;
        border: none;
        padding: 10px 20px;
        border-radius: 5px;
        cursor: pointer;
        font-size: 16px;
        font-weight: bold;
        line-height: 1.25;
        transition: all 0.3s ease;
    }

    button:hover {
        background-color: #4a3d9c;
    }

</style>
