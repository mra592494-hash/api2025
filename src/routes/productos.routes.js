import { Router } from "express"
//importar las funciones
import { prueba, getProductos,getProductosxId,postProducto,putProducto,deleteProducto } from "../controladores/productosCtrl.js";
import { verifyToken } from "../middlewares/verifyToken.js";

const router = Router();
// === RUTAS ===
//router.get('/productos', prueba);
//  Todas las rutas protegidas con JWT
router.get('/productos', verifyToken, getProductos);
router.get('/productos/:id', verifyToken, getProductosxId);
router.post('/productos', verifyToken, postProducto);
router.put('/productos/:id', verifyToken, putProducto);
router.delete('/productos/:id', verifyToken, deleteProducto);



export default router;
