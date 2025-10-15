### Notas de Prueba de la Aplicación

**Estado actual:**
- La aplicación se carga correctamente
- La interfaz visual es atractiva con gradientes de azul y morado
- La cuadrícula de 12x12 se muestra correctamente para el nivel 1
- Las palabras a encontrar están listadas: FIREWALL, MALWARE, PHISHING, CIFRADO, BACKUP
- Los contadores muestran: Nivel 1, Puntos 0, Encontradas 0/5

**Problema detectado:**
- Al hacer clic en las celdas, no se está registrando la selección visual (las celdas no cambian de color a cyan)
- Esto puede deberse a que el evento de mouse down no está funcionando correctamente

**Siguiente paso:**
- Revisar y corregir la lógica de selección de celdas en el código
