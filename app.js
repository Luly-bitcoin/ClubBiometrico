const express = require('express');
const path = require('path');
const conexion = require('./config/db');

const app = express();

app.set('view engine', 'ejs');

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {

    const sql = 'SELECT * FROM deportes';

    conexion.query(sql, (error, resultados) => {

        if(error){
            console.log(error);
            return;
        }

        res.render('index', {
            deportes: resultados
        });

    });

});

app.post('/verificar', (req, res) => {

    const { huella, deporte } = req.body;

    const sql = `
    
        SELECT 
            socios.id,
            socios.nombre,
            socios.apellido,
            socio_deporte.estado_pago

        FROM socios

        INNER JOIN socio_deporte
        ON socios.id = socio_deporte.id_socio

        WHERE socios.huella_codigo = ?
        AND socio_deporte.id_deporte = ?
    
    `;

    conexion.query(sql, [huella, deporte], (error, resultados) => {

        if(error){
            console.log(error);
            return;
        }

        if(resultados.length === 0){

            return res.json({
                color:'rojo',
                nombre:'SOCIO NO ENCONTRADO',
                mensaje:''
            });

        }

        const socio = resultados[0];

        let color = '';
        let mensaje = '';

        if(socio.estado_pago === 'AL_DIA'){
            color = 'VERDE';
            mensaje = 'CUOTA AL DÍA';
        }
        else if(socio.estado_pago === 'ATRASADO'){
            color = 'AMARILLO';
            mensaje = 'CUOTA ATRASADA';
        }
        else{
            color = 'ROJO';
            mensaje = 'CUOTA IMPAGA';
        }

        const sqlAcceso = `

            INSERT INTO accesos
            (id_socio, id_deporte, fecha_hora, resultado)

            VALUES (?, ?, NOW(), ?)

        `;

        conexion.query(
            sqlAcceso,
            [socio.id, deporte, color]
        );
        
        res.json({
            color: color.toLowerCase(),
            nombre: `${socio.nombre} ${socio.apellido}`,
            mensaje
        });

    });

});

app.get('/socios/nuevo', (req, res) => {

    const sql = 'SELECT * FROM deportes';

    conexion.query(sql, (error, deportes) => {

        if(error){
            console.log(error);
            return;
        }

        res.render('nuevoSocio', {
            deportes
        });

    });

});

app.post('/socios/nuevo', (req, res) => {

    const {
        nombre,
        apellido,
        dni,
        telefono,
        direccion,
        fecha_nacimiento,
        email,
        huella_codigo,
        honorifico,
        deportes
    } = req.body;

    const sql = `

        INSERT INTO socios
        (
            nombre,
            apellido,
            dni,
            telefono,
            direccion,
            fecha_nacimiento,
            email,
            fecha_alta,
            estado,
            huella_codigo,
            honorifico
        )

        VALUES (?, ?, ?, ?, ?, ?, ?, CURDATE(), 'ACTIVO', ?, ?)

    `;

    conexion.query(
        sql,
        [
            nombre,
            apellido,
            dni,
            telefono,
            direccion,
            fecha_nacimiento,
            email,
            huella_codigo,
            honorifico ? true : false
        ],

        (error, resultado) => {

            if(error){
                console.log(error);
                return;
            }

            const idSocio = resultado.insertId;

            if(deportes){

                const listaDeportes = Array.isArray(deportes)
                    ? deportes
                    : [deportes];

                listaDeportes.forEach(idDeporte => {

                    const sqlDeporte = `

                        INSERT INTO socio_deporte
                        (
                            id_socio,
                            id_deporte,
                            fecha_inscripcion,
                            activo,
                            estado_pago,
                            descuento
                        )

                        VALUES (?, ?, CURDATE(), true, 'AL_DIA', 0)

                    `;

                    conexion.query(
                        sqlDeporte,
                        [idSocio, idDeporte]
                    );

                });

            }

            res.redirect('/socios/nuevo');

        }
    );

});

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);
});