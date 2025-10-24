import { Router } from "express"
//importar las funciones
import { prueba, getProductos,getProductosxId,postProducto,putProducto,deleteProducto } from "../controladores/productosCtrl.js";
//import { verifyToken } from "../middlewares/verifyToken.js";

const router = Router();
// === RUTAS ===
//router.get('/productos', prueba);
//  Todas las rutas protegidas con JWT
router.get('/productos', getProductos);
router.get('/productos/:id', getProductosxId);
router.post('/productos', postProducto);
router.put('/productos/:id', putProducto);
router.delete('/productos/:id', deleteProducto);



export default router;

