// Script para simular la selección de palabras en la sopa de letras
// Este script se ejecutará en la consola del navegador

// Función para simular eventos de mouse
function simulateMouseEvent(element, eventType, clientX, clientY) {
  const event = new MouseEvent(eventType, {
    view: window,
    bubbles: true,
    cancelable: true,
    clientX: clientX,
    clientY: clientY
  });
  element.dispatchEvent(event);
}

// Obtener todas las celdas
const cells = Array.from(document.querySelectorAll('[class*="aspect-square"]'));
console.log('Total de celdas:', cells.length);

// Obtener el texto de cada celda
const gridLetters = cells.map(cell => cell.textContent);
console.log('Cuadrícula completa:', gridLetters.join(''));

// Buscar la palabra BACKUP
const word = 'BACKUP';
console.log('Buscando la palabra:', word);

// Función para encontrar una palabra en la cuadrícula
function findWord(word, gridSize = 12) {
  const directions = [
    [0, 1],   // horizontal derecha
    [1, 0],   // vertical abajo
    [1, 1],   // diagonal abajo-derecha
    [0, -1],  // horizontal izquierda
    [-1, 0],  // vertical arriba
    [-1, -1], // diagonal arriba-izquierda
    [1, -1],  // diagonal abajo-izquierda
    [-1, 1]   // diagonal arriba-derecha
  ];
  
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      for (const [dr, dc] of directions) {
        let found = true;
        const positions = [];
        
        for (let i = 0; i < word.length; i++) {
          const r = row + dr * i;
          const c = col + dc * i;
          
          if (r < 0 || r >= gridSize || c < 0 || c >= gridSize) {
            found = false;
            break;
          }
          
          const index = r * gridSize + c;
          if (gridLetters[index] !== word[i]) {
            found = false;
            break;
          }
          
          positions.push({ row: r, col: c, index: index });
        }
        
        if (found) {
          return positions;
        }
      }
    }
  }
  
  return null;
}

const backupPositions = findWord('BACKUP');
if (backupPositions) {
  console.log('BACKUP encontrado en posiciones:', backupPositions);
} else {
  console.log('BACKUP no encontrado');
}
