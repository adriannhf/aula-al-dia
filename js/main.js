$(function () {
  var noticias = [];
  var categoriaActual = "Todas";

  function formatearFecha(fecha) {
    var partes = fecha.split("-");
    return partes[2] + "/" + partes[1] + "/" + partes[0];
  }

  function crearMeta(noticia) {
    var meta = $("<div>").addClass("meta");
    $("<span>").addClass("categoria").text(noticia.categoria).appendTo(meta);
    $("<time>").attr("datetime", noticia.fecha).text(formatearFecha(noticia.fecha)).appendTo(meta);
    return meta;
  }

  // Se aplican juntos el filtro de categoría y el texto de búsqueda.
  function mostrarNoticias() {
    var texto = $("#buscar").val().trim().toLowerCase();
    var filtradas = noticias.filter(function (noticia) {
      var coincideCategoria = categoriaActual === "Todas" || noticia.categoria === categoriaActual;
      var contenido = (noticia.titulo + " " + noticia.resumen).toLowerCase();
      return coincideCategoria && contenido.includes(texto);
    });

    $("#lista-noticias").empty();
    filtradas.forEach(function (noticia) {
      var enlace = "noticia.html?id=" + noticia.id;
      var tarjeta = $("<article>").addClass("tarjeta");
      $("<img>").attr({ src: noticia.imagen, alt: noticia.alt, width: 640, height: 360 }).appendTo(tarjeta);
      var cuerpo = $("<div>").addClass("tarjeta-cuerpo").appendTo(tarjeta);
      cuerpo.append(crearMeta(noticia));
      var titulo = $("<h3>").appendTo(cuerpo);
      $("<a>").attr("href", enlace).text(noticia.titulo).appendTo(titulo);
      $("<p>").text(noticia.resumen).appendTo(cuerpo);
      $("<a>").attr({ href: enlace, "aria-label": "Leer noticia: " + noticia.titulo }).addClass("leer").text("Leer noticia →").appendTo(cuerpo);
      $("#lista-noticias").append(tarjeta);
    });

    if (filtradas.length === 0) {
      $("#estado").text("No hay noticias con esos filtros. Prueba otra palabra o categoría.");
    } else {
      $("#estado").text(filtradas.length + (filtradas.length === 1 ? " noticia encontrada" : " noticias encontradas"));
    }
  }

  function mostrarDetalle() {
    var id = new URLSearchParams(window.location.search).get("id");
    var noticia = noticias.find(function (elemento) {
      return String(elemento.id) === id;
    });
    if (!noticia) {
      document.title = "Noticia no encontrada | Aula al día";
      $("#estado").text("No se ha encontrado esa noticia.");
      $("#detalle").append($("<h1>").text("Noticia no encontrada"));
      return;
    }

    document.title = noticia.titulo + " | Aula al día";
    $("#estado").hide();
    var detalle = $("#detalle");
    detalle.append(crearMeta(noticia));
    $("<h1>").text(noticia.titulo).appendTo(detalle);
    $("<p>").addClass("entradilla").text(noticia.resumen).appendTo(detalle);
    $("<img>").addClass("imagen-noticia").attr({ src: noticia.imagen, alt: noticia.alt, width: 640, height: 360 }).appendTo(detalle);
    noticia.contenido.forEach(function (parrafo) {
      $("<p>").text(parrafo).appendTo(detalle);
    });
    $("<p>").addClass("nota").text("Noticia ficticia e ilustración preparadas para este proyecto de clase.").appendTo(detalle);
  }

  $(".filtros button").on("click", function () {
    categoriaActual = $(this).attr("data-categoria");
    $(".filtros button").removeClass("activo").attr("aria-pressed", "false");
    $(this).addClass("activo").attr("aria-pressed", "true");
    mostrarNoticias();
  });
  $("#buscar").on("input", mostrarNoticias);

  // Una sola carga del JSON sirve tanto para la portada como para el detalle.
  $.getJSON("datos/noticias.json")
    .done(function (datos) {
      noticias = datos;
      if ($("#lista-noticias").length) {
        mostrarNoticias();
      } else {
        mostrarDetalle();
      }
    })
    .fail(function () {
      $("#estado").text("No se han podido cargar las noticias. Recarga la página. Si has abierto el archivo directamente, utiliza un servidor local como se explica en LEEME.txt.");
    });
});
