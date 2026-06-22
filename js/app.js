$(document).ready(function () {
    // --- 1. Inicializar local storage ---
    if (localStorage.getItem("walletBalance") === null) {
        localStorage.setItem("walletBalance", 500000); // Saldo base inicial
    }
    if (localStorage.getItem("walletContacts") === null) {
        //registro de contactos
        let defaultContacts = ["María Delgado", "Carlos Mendoza", "Ana Valencia"];
        localStorage.setItem("walletContacts", JSON.stringify(defaultContacts));
    }
    if (localStorage.getItem("walletTransactions") === null) {
        // abono inicial
        let defaultTx = [
            { date: "2026-06-15 14:30", type: "Depósito", detail: "Abono inicial", amount: 500000, class: "text-success" }
        ];
        localStorage.setItem("walletTransactions", JSON.stringify(defaultTx));
    }


    // Mostrar saldo actualizado en tiempo real
    if ($("#balanceDisplay").length) {
        let currentBalance = parseFloat(localStorage.getItem("walletBalance"));
        $("#balanceDisplay").text("$" + currentBalance.toLocaleString("es-CL"));
    }

    // Cargar Lista de Contactos en pantalla
    function loadContacts() {
        if ($("#contactList").length) {
            let contacts = JSON.parse(localStorage.getItem("walletContacts"));
            $("#contactList").empty();
            contacts.forEach(function (contact) {
                $("#contactList").append(`<li class="list-group-item d-flex justify-content-between align-items-center">${contact}</li>`);
            });
        }
    }
    loadContacts();

    // Cargar Historial de Transacciones en la tabla
    if ($("#transactionTableBody").length) {
        let transactions = JSON.parse(localStorage.getItem("walletTransactions"));
        $("#transactionTableBody").empty();
        if (transactions.length === 0) {
            $("#transactionTableBody").append(`<tr><td colspan="4" class="text-center text-muted">No registras movimientos recientes.</td></tr>`);
        } else {
            // Mostrar desde el más reciente arriba
            transactions.reverse().forEach(function (tx) {
                let prefix = tx.type === "Depósito" ? "+" : "-";
                $("#transactionTableBody").append(`
                    <tr>
                        <td>${tx.date}</td>
                        <td><span class="badge ${tx.type === 'Depósito' ? 'bg-success' : 'bg-danger'}">${tx.type}</span></td>
                        <td>${tx.detail}</td>
                        <td class="text-end fw-bold ${tx.class}">${prefix} $${tx.amount.toLocaleString("es-CL")}</td>
                    </tr>
                `);
            });
        }
    }

    // --- 3. EVENTOS Y ACCIONES ---  

    // Login Simulado en caso de falla
    /*$("#loginForm").on("submit", function (e) {
        e.preventDefault();
        if ($("#email").val() === "user@alkemy.com" && $("#password").val() === "123456") {
            window.location.href = "menu.html";
        } else {
            $("#loginError").removeClass("d-none").hide().fadeIn();
        }
    });*/

    // Registrar Depósito
    $("#depositForm").on("submit", function (e) {
        e.preventDefault();
        let amount = parseFloat($("#depositAmount").val());
        if (amount > 0) {
            let currentBalance = parseFloat(localStorage.getItem("walletBalance"));
            let newBalance = currentBalance + amount;
            localStorage.setItem("walletBalance", newBalance);

            // Guardar en el historial
            let transactions = JSON.parse(localStorage.getItem("walletTransactions"));
            let now = new Date().toLocaleString();
            transactions.push({ date: now, type: "Depósito", detail: "Depósito de Caja", amount: amount, class: "text-success" });
            localStorage.setItem("walletTransactions", JSON.stringify(transactions));

            $("#successMessage").text(`¡Excelente! Depositaste $${amount.toLocaleString("es-CL")} con éxito.`).removeClass("d-none").hide().fadeIn();
            $("#depositAmount").val("");
        }
    });

    // Agregar Nuevo Contacto 
    $("#addContactForm").on("submit", function (e) {
        e.preventDefault();
        let name = $("#newContactName").val().trim();
        if (name) {
            let contacts = JSON.parse(localStorage.getItem("walletContacts"));
            contacts.push(name);
            localStorage.setItem("walletContacts", JSON.stringify(contacts));
            $("#newContactName").val("");
            loadContacts();
        }
    });

    // Autocompletar campo "Buscar Contacto" 
    $("#searchContact").on("input", function () {
        let inputVal = $(this).val().toLowerCase();
        let suggestionsContainer = $("#suggestions");
        suggestionsContainer.empty();

        if (inputVal.length > 0) {
            let contacts = JSON.parse(localStorage.getItem("walletContacts"));
            let filtered = contacts.filter(c => c.toLowerCase().includes(inputVal));

            if (filtered.length > 0) {
                suggestionsContainer.removeClass("d-none");
                filtered.forEach(function (contact) {
                    suggestionsContainer.append(`<button type="button" class="list-group-item list-group-item-action suggest-item">${contact}</button>`);
                });
            } else {
                suggestionsContainer.addClass("d-none");
            }
        } else {
            suggestionsContainer.addClass("d-none");
        }
    });


    // Seleccionar contacto desde el autocompletado
    $(document).on("click", ".suggest-item", function () {
        $("#searchContact").val($(this).text());
        $("#suggestions").addClass("d-none");
    });

    // Procesar Envío de Dinero (Simulación de transferencia)
    $("#sendMoneyForm").on("submit", function (e) {
        e.preventDefault();
        let contact = $("#searchContact").val();
        let amount = parseFloat($("#sendAmount").val());
        let currentBalance = parseFloat(localStorage.getItem("walletBalance"));

        let alertContainer = $("#sendAlert");
        alertContainer.addClass("d-none").removeClass("alert-success alert-danger");

        if (amount > currentBalance) {
            alertContainer.text("Fondos insuficientes para completar esta transferencia.").addClass("alert-danger").removeClass("d-none").hide().fadeIn();
        } else if (amount > 0) {
            // Restar saldo
            let newBalance = currentBalance - amount;
            localStorage.setItem("walletBalance", newBalance);

            // Registrar movimiento
            let transactions = JSON.parse(localStorage.getItem("walletTransactions"));
            let now = new Date().toLocaleString();
            transactions.push({ date: now, type: "Transferencia", detail: `Envío a ${contact}`, amount: amount, class: "text-danger" });
            localStorage.setItem("walletTransactions", JSON.stringify(transactions));

            alertContainer.text(`¡Transferencia de $${amount.toLocaleString("es-CL")} enviada con éxito a ${contact}!`).addClass("alert-success").removeClass("d-none").hide().fadeIn();

            $("#searchContact").val("");
            $("#sendAmount").val("");
        }
    });


    // Limpiar Historial de Transacciones
    $("#clearTransactions").on("click", function () {
        if (confirm("¿Seguro que deseas vaciar el historial de movimientos?")) {
            localStorage.setItem("walletTransactions", JSON.stringify([]));
            location.reload();
        }
    });

    // --- MOSTRAR / OCULTAR CONTRASEÑA ---
    $("#togglePassword").on("click", function () {
        const passwordInput = $("#password");
        const eyeIcon = $("#eyeIcon");

        // Intercambiar el tipo de input
        if (passwordInput.attr("type") === "password") {
            passwordInput.attr("type", "text");
            eyeIcon.removeClass("bi-eye").addClass("bi-eye-slash");
        } else {
            passwordInput.attr("type", "password");
            eyeIcon.removeClass("bi-eye-slash").addClass("bi-eye");
        }
    });

    // --- ENVIAR FORMULARIO CON ANIMACIÓN DE CARGA ---
    $("#loginForm").on("submit", function (e) {
        e.preventDefault();

        const email = $("#email").val().trim();
        const password = $("#password").val();
        const loginError = $("#loginError");
        const spinner = $("#loginSpinner");
        const btnLogin = $("#btnLogin");

        // Ocultar errores previos de forma suave
        loginError.addClass("d-none");

        // Activar estado de carga en el botón
        spinner.removeClass("d-none");
        btnLogin.prop("disabled", true).addClass("opacity-75");

        // Simular una pequeña espera de red (1.2 segundos) para que se vea profesional
        setTimeout(function () {
            if (email === "user@alkemy.com" && password === "123456") {
                location.replace("menu.html");
            } else {
                // Desactivar carga y mostrar error con efecto jQuery
                spinner.addClass("d-none");
                btnLogin.prop("disabled", false).removeClass("opacity-75");

                loginError.removeClass("d-none").hide().fadeIn();
            }
        }, 1200);
    });

    $(document).ready(function() {

    $("#buscar").on("keyup", function() {
        let valor = $(this).val().toLowerCase();

        $("#transactionTableBody tr").filter(function() {
            $(this).toggle(
                $(this).text().toLowerCase().includes(valor)
            );
        });

    });

});
   

});