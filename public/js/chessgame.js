const socket=io();
const chess=new Chess();
const boardElement=document.querySelector('.chessboard');

let draggedPiece=null;
let sourceSquare=null;
let playerRole=null;

const renderBoard=()=>{
    const board = chess.board();
    boardElement.innerHTML = '';
    board.forEach((row,rowindex)=>{
        row.forEach((square,squareindex)=>{
            const squareElement=document.createElement('div');
            squareElement.classList.add('square',(rowindex + squareindex) % 2 === 0 ? 'light' : 'dark');

            squareElement.dataset.row=rowindex;
            squareElement.dataset.col=squareindex;

            if(square){
                const pieceElement=document.createElement('div');
                pieceElement.classList.add('piece',square.color==='w' ? 'white' : 'black');
                pieceElement.innerHTML=getpieceunicode(square);
                pieceElement.draggable= playerRole===square.color;
                
                pieceElement.addEventListener('dragstart',(e)=>{
                    if(pieceElement.draggable){
                        draggedPiece=pieceElement;
                        sourceSquare={row:rowindex,col:squareindex};
                        e.dataTransfer.setData('text/plain', 'drag');
                    }
                })
                pieceElement.addEventListener('dragend',(e)=>{
                    draggedPiece=null;
                    sourceSquare=null;
                });
                squareElement.appendChild(pieceElement);
            }
            
            squareElement.addEventListener('dragover',(e)=>{
                e.preventDefault();
            });
            squareElement.addEventListener('drop',(e)=>{
                e.preventDefault();
                if(draggedPiece){
                    const targetSquare={
                        row:parseInt(squareElement.dataset.row),
                        col:parseInt(squareElement.dataset.col)
                    };
                    handlemove(sourceSquare,targetSquare);
                }
            }); 
           boardElement.appendChild(squareElement);
        });
    })

    if(playerRole==='b'){
        boardElement.classList.add('flipped');
    }
    else{
        boardElement.classList.remove('flipped');
    }
};

const handlemove =(source,target)=>{
    if(!source || !target) return;
    const move={
        from:`${String.fromCharCode(97 + source.col)}${8 - source.row}`,
        to:`${String.fromCharCode(97 + target.col)}${8 - target.row}`,
        promotion:'q',
    };

    const result = chess.move(move);
    if(!result){
        console.warn('Illegal move attempted:', move);
        return;
    }
    socket.emit('move', move);
    renderBoard();
};

const getpieceunicode=(piece)=>{
    const white = { p:'♙', r:'♖', n:'♘', b:'♗', q:'♕', k:'♔' };
    const black = { p:'♟', r:'♜', n:'♞', b:'♝', q:'♛', k:'♚' };
    const map = piece.color === 'w' ? white : black;
    return map[piece.type] || '';
};

socket.on('playerRole',(role)=>{
    playerRole = role;
    renderBoard();
});

socket.on('spectatorRole',()=>{
    playerRole=null;
    renderBoard();
});

socket.on('boardState',(fen)=>{
    chess.load(fen);
    renderBoard();
});

socket.on('move',(move)=>{
    const result = chess.move(move);
    if (result) {
        renderBoard();
    }
});

renderBoard();
