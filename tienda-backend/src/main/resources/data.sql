WITH catalogo(id,nombre,precio,imagen) AS (VALUES
(1, 'The Last of Us', 12000, '/Imagenes/thelast.png'),
(2, 'God Of War', 12000, '/Imagenes/gow.png'),
(3, 'Call Of Duty', 15000, '/Imagenes/call.png'),
(4, 'Helldivers', 28000, '/Imagenes/hell.png'),
(5, 'GTAVI', 90000, '/Imagenes/gta.png'),
(6, 'Need For Speed', 60000, '/Imagenes/need.png'),
(7, 'Gran Turismo', 22000, '/Imagenes/granturismo.png'),
(8, 'Forza Horizon', 35000, '/Imagenes/forza.png'),
(9, 'F1', 45000, '/Imagenes/f1.png'),
(10, 'Burnout', 8000, '/Imagenes/burnout.png'))
INSERT INTO producto SELECT * FROM catalogo WHERE NOT EXISTS (SELECT 1 FROM inicializacion WHERE version=1) ON CONFLICT(id) DO NOTHING;
INSERT OR IGNORE INTO inicializacion VALUES (1);
