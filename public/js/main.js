async function verificarHuella(){

    const huella = document.getElementById('huella').value;
    const deporte = document.querySelector('select').value;

    const respuesta = await fetch('/verificar', {

        method:'POST',

        headers:{
            'Content-Type':'application/json'
        },

        body: JSON.stringify({
            huella,
            deporte
        })

    });

    const data = await respuesta.json();

    const resultado = document.getElementById('resultado');

    resultado.className = 'resultado';

    resultado.classList.add(data.color);
    document.body.className = data.color;
    setTimeout(() => {
        document.body.className = '';
        resultado.className = 'resultado';
        resultado.innerHTML = '';
        document.getElementById('huella').value = '';   
    }, 4000);

    resultado.innerHTML = `
        ${data.nombre} <br>
        ${data.mensaje}
    `;
}