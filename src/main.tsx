import { createRoot } from 'react-dom/client';
import App from './App';
import './estilos.css';

const raiz = document.getElementById('raiz');
if (!raiz) throw new Error('Elemento #raiz não encontrado no documento.');

// Sem StrictMode de propósito: a montagem dupla que ele faz em desenvolvimento
// criaria e destruiria dois contextos WebGL na mesma tela.
createRoot(raiz).render(<App />);
