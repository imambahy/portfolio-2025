// Theme preference shared by the toggle (client) and the pre-paint script (layout).
export const THEME_STORAGE_KEY = "theme";

// Runs in <head> before first paint so a stored negative preference never flashes positive.
export const themeInitScript = `try{if(localStorage.getItem("${THEME_STORAGE_KEY}")==="negative")document.documentElement.dataset.theme="negative"}catch(e){}`;
