const mysql = require('mysql2');

const conexion = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'club_biometrico'
});

conexion.connect((error) => {

    if(error){
        console.log('Error de conexión:', error);
        return;
    }

    console.log('Conexión exitosa a MySQL');
});

module.exports = conexion;