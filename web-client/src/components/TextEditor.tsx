import React, { useState, useRef, useEffect } from 'react';
import AIAssistant from './AIAssistant';
import styles from './TextEditor.module.css';

// Importaremos jsPDF y html2canvas dinámicamente para evitar problemas de SSR
let jsPDF: any = null;
let html2canvas: any = null;

if (typeof window !== 'undefined') {
    import('jspdf').then(module => { jsPDF = module.jsPDF; });
    import('html2canvas').then(module => { html2canvas = module.default; });
}

interface EditorDocument {
    title: string;
    content: string;
    lastSaved?: Date;
    wordCount: number;
    characterCount: number;
    documentId?: string; // ID del documento en la BD
}

const TextEditor: React.FC = () => {
    const [document, setDocument] = useState<EditorDocument>({
        title: 'Documento sin título',
        content: '',
        wordCount: 0,
        characterCount: 0
    });
    const [isSaving, setIsSaving] = useState(false);
    const [showAI, setShowAI] = useState(true);
    const [fontSize, setFontSize] = useState(16);
    const [fontFamily, setFontFamily] = useState('Arial');
    const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right' | 'justify'>('left');
    const [savedDocuments, setSavedDocuments] = useState<any[]>([]);
    const [showDocumentList, setShowDocumentList] = useState(false);
    const editorRef = useRef<HTMLDivElement>(null);
    const titleInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        updateStats();
    }, [document.content]);

    const updateStats = () => {
        const text = editorRef.current?.innerText || '';
        const words = text.trim().split(/\s+/).filter(w => w.length > 0).length;
        const chars = text.length;
        
        setDocument(prev => ({
            ...prev,
            wordCount: words,
            characterCount: chars
        }));
    };

    const handleContentChange = () => {
        if (editorRef.current) {
            setDocument(prev => ({
                ...prev,
                content: editorRef.current?.innerHTML || ''
            }));
        }
    };

    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setDocument(prev => ({
            ...prev,
            title: e.target.value || 'Documento sin título'
        }));
    };

    const execCommand = (command: string, value: string = '') => {
        // Guardar la selección actual
        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0) {
            editorRef.current?.focus();
            return;
        }

        // Solo aplicar si hay texto seleccionado o el cursor está en el editor
        if (selection.toString().length > 0 || editorRef.current?.contains(selection.anchorNode)) {
            window.document.execCommand(command, false, value);
        }
        
        editorRef.current?.focus();
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                alert('⚠️ Debes iniciar sesión para guardar documentos');
                setIsSaving(false);
                return;
            }

            if (!jsPDF || !html2canvas) {
                alert('⚠️ Cargando librerías... Intenta de nuevo en un momento.');
                setIsSaving(false);
                return;
            }

            // 1. Generar PDF del contenido
            const tempContainer = window.document.createElement('div');
            tempContainer.style.position = 'absolute';
            tempContainer.style.left = '-9999px';
            tempContainer.style.width = '210mm';
            tempContainer.style.padding = '20mm';
            tempContainer.style.background = 'white';
            tempContainer.style.fontFamily = fontFamily;
            tempContainer.style.fontSize = `${fontSize}px`;
            tempContainer.style.lineHeight = '1.6';
            
            tempContainer.innerHTML = `
                <h1 style="border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px;">
                    ${document.title}
                </h1>
                ${document.content}
            `;
            
            window.document.body.appendChild(tempContainer);

            const canvas = await html2canvas(tempContainer, {
                scale: 2,
                useCORS: true,
                backgroundColor: '#ffffff'
            });

            window.document.body.removeChild(tempContainer);

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });

            const imgWidth = 210;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);

            // 2. Convertir PDF a Blob
            const pdfBlob = pdf.output('blob');
            
            // 3. Subir PDF al storage
            const formData = new FormData();
            formData.append('file', pdfBlob, `${document.title}.pdf`);
            
            const uploadResponse = await fetch('http://localhost:3000/storage/upload', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            if (!uploadResponse.ok) {
                const uploadError = await uploadResponse.json();
                throw new Error(uploadError.message || 'Error al subir PDF');
            }

            const uploadResult = await uploadResponse.json();
            const { fileUrl, storageId } = uploadResult.data;

            // 4. Guardar documento con referencia al PDF y contenido HTML editable
            // Comprimir el contenido si es muy largo
            let contentToSave = document.content;
            if (contentToSave.length > 50000) {
                // Si el contenido es muy largo, solo guardar un extracto
                console.warn('⚠️ Contenido muy largo, se guardará de forma resumida');
                contentToSave = contentToSave.substring(0, 50000) + '...';
            }

            const docResponse = await fetch('http://localhost:3000/documents', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    title: document.title,
                    description: `Documento creado en el editor de texto. ${document.wordCount} palabras, ${document.characterCount} caracteres.`,
                    fileName: `${document.title}.pdf`,
                    fileSize: pdfBlob.size,
                    mimeType: 'application/pdf',
                    fileUrl: fileUrl,
                    storageId: storageId,
                    tags: ['editor', 'documento', 'pdf'],
                    metadata: {
                        wordCount: document.wordCount,
                        characterCount: document.characterCount,
                        fontFamily,
                        fontSize,
                        editableContent: contentToSave,
                        createdWith: 'text-editor'
                    }
                })
            });

            if (docResponse.ok) {
                const savedDoc = await docResponse.json();
                setDocument(prev => ({
                    ...prev,
                    lastSaved: new Date()
                }));
                alert(`✅ Documento guardado correctamente como PDF\n📄 Tamaño: ${(pdfBlob.size / 1024).toFixed(2)} KB`);
            } else {
                const error = await docResponse.json();
                alert(`❌ Error al guardar documento: ${error.message || 'Error desconocido'}`);
            }
        } catch (err) {
            console.error('Error guardando documento:', err);
            const errorMessage = (err && typeof err === 'object' && 'message' in err) ? err.message : 'Error de conexión. Verifica que los servicios estén activos.';
            alert(`❌ Error: ${errorMessage}`);
        } finally {
            setIsSaving(false);
        }
    };

    const handleExportPDF = async () => {
        if (!jsPDF || !html2canvas) {
            alert('Cargando librerías de exportación... Intenta de nuevo en un momento.');
            return;
        }

        try {
            // Crear un contenedor temporal para el PDF
            const tempContainer = window.document.createElement('div');
            tempContainer.style.position = 'absolute';
            tempContainer.style.left = '-9999px';
            tempContainer.style.width = '210mm'; // A4 width
            tempContainer.style.padding = '20mm';
            tempContainer.style.background = 'white';
            tempContainer.style.fontFamily = fontFamily;
            tempContainer.style.fontSize = `${fontSize}px`;
            tempContainer.style.lineHeight = '1.6';
            
            tempContainer.innerHTML = `
                <h1 style="border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px;">
                    ${document.title}
                </h1>
                ${document.content}
            `;
            
            window.document.body.appendChild(tempContainer);

            // Convertir a canvas
            const canvas = await html2canvas(tempContainer, {
                scale: 2,
                useCORS: true,
                backgroundColor: '#ffffff'
            });

            window.document.body.removeChild(tempContainer);

            // Crear PDF
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });

            const imgWidth = 210; // A4 width in mm
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            let heightLeft = imgHeight;
            let position = 0;

            // Agregar primera página
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= 297; // A4 height in mm

            // Agregar páginas adicionales si es necesario
            while (heightLeft > 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                heightLeft -= 297;
            }

            pdf.save(`${document.title}.pdf`);
        } catch (error) {
            console.error('Error exportando a PDF:', error);
            alert('Error al exportar a PDF. Intenta con exportar a Word o HTML.');
        }
    };

    const handleExportWord = () => {
        const content = `
            <html xmlns:o='urn:schemas-microsoft-com:office:office' 
                  xmlns:w='urn:schemas-microsoft-com:office:word' 
                  xmlns='http://www.w3.org/TR/REC-html40'>
            <head>
                <meta charset='utf-8'>
                <title>${document.title}</title>
                <style>
                    body {
                        font-family: ${fontFamily}, sans-serif;
                        font-size: ${fontSize}pt;
                        line-height: 1.6;
                    }
                </style>
            </head>
            <body>
                <h1>${document.title}</h1>
                ${document.content}
            </body>
            </html>
        `;

        const blob = new Blob(['\ufeff', content], {
            type: 'application/msword'
        });
        const url = URL.createObjectURL(blob);
        const a = window.document.createElement('a');
        a.href = url;
        a.download = `${document.title}.doc`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handlePrint = () => {
        window.print();
    };

    const handleInsertLink = () => {
        const url = prompt('Ingresa la URL:');
        if (url) {
            execCommand('createLink', url);
        }
    };

    const handleInsertImage = () => {
        const url = prompt('Ingresa la URL de la imagen:');
        if (url) {
            execCommand('insertImage', url);
        }
    };

    const handleClearFormatting = () => {
        execCommand('removeFormat');
    };

    const loadSavedDocuments = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;

            const response = await fetch('http://localhost:3000/documents?tags=editor', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const result = await response.json();
                // El backend devuelve { data: { documents: [...], pagination: {...} } }
                const docs = result.data?.documents || result.data || [];
                setSavedDocuments(docs);
                setShowDocumentList(true);
            }
        } catch (error) {
            console.error('Error cargando documentos:', error);
            alert('❌ Error al cargar la lista de documentos');
        }
    };

    const loadDocument = async (docId: string) => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                alert('⚠️ Debes iniciar sesión para abrir documentos');
                return;
            }

            console.log('📂 Cargando documento ID:', docId);

            const response = await fetch(`http://localhost:3000/documents/${docId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('❌ Error HTTP:', response.status, errorText);
                alert(`❌ Error al cargar documento: ${response.status}`);
                return;
            }

            const result = await response.json();
            console.log('📄 Documento recibido:', result);
            const doc = result.data;
            
            if (!doc) {
                console.error('❌ No se encontró el documento en la respuesta');
                alert('❌ No se pudo encontrar el documento');
                return;
            }

            console.log('📝 Metadata del documento:', doc.metadata);

            // Cargar contenido HTML editable desde metadata
            if (doc.metadata?.editableContent) {
                console.log('✅ Contenido editable encontrado, cargando...');
                setDocument({
                    title: doc.title,
                    content: doc.metadata.editableContent,
                    wordCount: doc.metadata.wordCount || 0,
                    characterCount: doc.metadata.characterCount || 0,
                    documentId: doc._id,
                    lastSaved: new Date(doc.updatedAt)
                });

                // Actualizar el editor
                if (editorRef.current) {
                    editorRef.current.innerHTML = doc.metadata.editableContent;
                }

                // Restaurar configuración de fuente
                if (doc.metadata.fontFamily) setFontFamily(doc.metadata.fontFamily);
                if (doc.metadata.fontSize) setFontSize(doc.metadata.fontSize);

                setShowDocumentList(false);
                alert('✅ Documento cargado correctamente');
            } else {
                console.warn('⚠️ El documento no tiene contenido editable guardado');
                console.log('Estructura del documento:', {
                    title: doc.title,
                    hasMetadata: !!doc.metadata,
                    metadata: doc.metadata
                });
                alert('⚠️ Este documento no tiene contenido editable.\n\nPuede ser un archivo PDF o documento creado fuera del editor.');
                setShowDocumentList(false);
            }
        } catch (error) {
            console.error('❌ Error cargando documento:', error);
            alert('❌ Error al cargar el documento: ' + (error instanceof Error ? error.message : 'Error desconocido'));
        }
    };

    const createNewDocument = () => {
        if (document.content && !window.confirm('¿Deseas crear un nuevo documento? Los cambios no guardados se perderán.')) {
            return;
        }

        setDocument({
            title: 'Documento sin título',
            content: '',
            wordCount: 0,
            characterCount: 0
        });

        if (editorRef.current) {
            editorRef.current.innerHTML = '';
        }
    };

    return (
        <div className={styles.editorContainer}>
            <div className={styles.editorSection}>
                {/* Barra de herramientas superior */}
                <div className={styles.topBar}>
                    <div className={styles.titleSection}>
                        <input
                            ref={titleInputRef}
                            type="text"
                            className={styles.titleInput}
                            value={document.title}
                            onChange={handleTitleChange}
                            placeholder="Título del documento"
                        />
                    </div>
                    <div className={styles.actionButtons}>
                        <button 
                            className={styles.newButton}
                            onClick={createNewDocument}
                            title="Nuevo documento"
                        >
                            📄 Nuevo
                        </button>
                        <button 
                            className={styles.openButton}
                            onClick={loadSavedDocuments}
                            title="Abrir documento guardado"
                        >
                            📂 Abrir
                        </button>
                        <button 
                            className={styles.saveButton}
                            onClick={handleSave}
                            disabled={isSaving}
                        >
                            {isSaving ? '⏳ Guardando...' : '💾 Guardar'}
                        </button>
                        <button 
                            className={styles.exportButton}
                            onClick={handleExportPDF}
                        >
                            📄 Exportar PDF
                        </button>
                        <button 
                            className={styles.exportButton}
                            onClick={handleExportWord}
                        >
                            📝 Exportar Word
                        </button>
                        <button 
                            className={styles.exportButton}
                            onClick={handlePrint}
                        >
                            🖨️ Imprimir
                        </button>
                        <button 
                            className={styles.toggleAIButton}
                            onClick={() => setShowAI(!showAI)}
                        >
                            {showAI ? '🤖 Ocultar IA' : '🤖 Mostrar IA'}
                        </button>
                    </div>
                </div>

                {/* Barra de herramientas de formato */}
                <div className={styles.toolbar}>
                    <div className={styles.toolbarGroup}>
                        <select 
                            className={styles.fontSelect}
                            value={fontFamily}
                            onChange={(e) => {
                                setFontFamily(e.target.value);
                                execCommand('fontName', e.target.value);
                            }}
                        >
                            <option value="Arial">Arial</option>
                            <option value="Times New Roman">Times New Roman</option>
                            <option value="Courier New">Courier New</option>
                            <option value="Georgia">Georgia</option>
                            <option value="Verdana">Verdana</option>
                            <option value="Comic Sans MS">Comic Sans MS</option>
                        </select>

                        <select 
                            className={styles.sizeSelect}
                            value={fontSize}
                            onChange={(e) => {
                                setFontSize(Number(e.target.value));
                                execCommand('fontSize', '7');
                            }}
                        >
                            <option value="12">12</option>
                            <option value="14">14</option>
                            <option value="16">16</option>
                            <option value="18">18</option>
                            <option value="20">20</option>
                            <option value="24">24</option>
                            <option value="28">28</option>
                            <option value="32">32</option>
                        </select>
                    </div>

                    <div className={styles.toolbarDivider}></div>

                    <div className={styles.toolbarGroup}>
                        <button 
                            className={styles.toolButton}
                            onClick={() => execCommand('bold')}
                            title="Negrita (Ctrl+B)"
                        >
                            <strong>B</strong>
                        </button>
                        <button 
                            className={styles.toolButton}
                            onClick={() => execCommand('italic')}
                            title="Cursiva (Ctrl+I)"
                        >
                            <em>I</em>
                        </button>
                        <button 
                            className={styles.toolButton}
                            onClick={() => execCommand('underline')}
                            title="Subrayado (Ctrl+U)"
                        >
                            <u>U</u>
                        </button>
                        <button 
                            className={styles.toolButton}
                            onClick={() => execCommand('strikeThrough')}
                            title="Tachado"
                        >
                            <s>S</s>
                        </button>
                    </div>

                    <div className={styles.toolbarDivider}></div>

                    <div className={styles.toolbarGroup}>
                        <button 
                            className={styles.toolButton}
                            onClick={() => execCommand('justifyLeft')}
                            title="Alinear a la izquierda"
                        >
                            ≡
                        </button>
                        <button 
                            className={styles.toolButton}
                            onClick={() => execCommand('justifyCenter')}
                            title="Centrar"
                        >
                            ≣
                        </button>
                        <button 
                            className={styles.toolButton}
                            onClick={() => execCommand('justifyRight')}
                            title="Alinear a la derecha"
                        >
                            ≡
                        </button>
                        <button 
                            className={styles.toolButton}
                            onClick={() => execCommand('justifyFull')}
                            title="Justificar"
                        >
                            ≣
                        </button>
                    </div>

                    <div className={styles.toolbarDivider}></div>

                    <div className={styles.toolbarGroup}>
                        <button 
                            className={styles.toolButton}
                            onClick={() => execCommand('insertUnorderedList')}
                            title="Lista con viñetas"
                        >
                            ⦿
                        </button>
                        <button 
                            className={styles.toolButton}
                            onClick={() => execCommand('insertOrderedList')}
                            title="Lista numerada"
                        >
                            ⒈
                        </button>
                        <button 
                            className={styles.toolButton}
                            onClick={() => execCommand('indent')}
                            title="Aumentar sangría"
                        >
                            →
                        </button>
                        <button 
                            className={styles.toolButton}
                            onClick={() => execCommand('outdent')}
                            title="Reducir sangría"
                        >
                            ←
                        </button>
                    </div>

                    <div className={styles.toolbarDivider}></div>

                    <div className={styles.toolbarGroup}>
                        <button 
                            className={styles.toolButton}
                            onClick={handleInsertLink}
                            title="Insertar enlace"
                        >
                            🔗
                        </button>
                        <button 
                            className={styles.toolButton}
                            onClick={handleInsertImage}
                            title="Insertar imagen"
                        >
                            🖼️
                        </button>
                        <button 
                            className={styles.toolButton}
                            onClick={handleClearFormatting}
                            title="Limpiar formato"
                        >
                            🧹
                        </button>
                    </div>

                    <div className={styles.toolbarDivider}></div>

                    <div className={styles.toolbarGroup}>
                        <button 
                            className={styles.toolButton}
                            onClick={() => execCommand('undo')}
                            title="Deshacer (Ctrl+Z)"
                        >
                            ↶
                        </button>
                        <button 
                            className={styles.toolButton}
                            onClick={() => execCommand('redo')}
                            title="Rehacer (Ctrl+Y)"
                        >
                            ↷
                        </button>
                    </div>
                </div>

                {/* Área de edición */}
                <div className={styles.editorWrapper}>
                    <div 
                        ref={editorRef}
                        className={styles.editor}
                        contentEditable
                        onInput={handleContentChange}
                        style={{
                            fontFamily,
                            fontSize: `${fontSize}px`,
                            textAlign
                        }}
                        suppressContentEditableWarning
                        spellCheck
                    />
                </div>

                {/* Barra de estado */}
                <div className={styles.statusBar}>
                    <div className={styles.stats}>
                        <span>📊 Palabras: {document.wordCount}</span>
                        <span>📝 Caracteres: {document.characterCount}</span>
                        {document.lastSaved && (
                            <span>💾 Guardado: {document.lastSaved.toLocaleTimeString('es-ES')}</span>
                        )}
                    </div>
                    <div className={styles.zoom}>
                        <button onClick={() => setFontSize(Math.max(10, fontSize - 2))}>-</button>
                        <span>{Math.round((fontSize / 16) * 100)}%</span>
                        <button onClick={() => setFontSize(Math.min(32, fontSize + 2))}>+</button>
                    </div>
                </div>
            </div>

            {/* Panel del Asistente IA */}
            {showAI && (
                <div className={styles.aiPanel}>
                    <AIAssistant />
                </div>
            )}

            {/* Modal de documentos guardados */}
            {showDocumentList && (
                <div className={styles.modalOverlay} onClick={() => setShowDocumentList(false)}>
                    <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <h2>📂 Documentos Guardados</h2>
                            <button 
                                className={styles.closeButton}
                                onClick={() => setShowDocumentList(false)}
                            >
                                ✕
                            </button>
                        </div>
                        <div className={styles.documentListContainer}>
                            {savedDocuments.length === 0 ? (
                                <div className={styles.emptyState}>
                                    <p>📭 No hay documentos guardados</p>
                                    <small>Los documentos creados desde el editor aparecerán aquí</small>
                                </div>
                            ) : (
                                savedDocuments.map((doc) => (
                                    <div 
                                        key={doc._id}
                                        className={styles.documentItem}
                                        onClick={() => loadDocument(doc._id)}
                                    >
                                        <div className={styles.docIcon}>📄</div>
                                        <div className={styles.docInfo}>
                                            <h3>{doc.title}</h3>
                                            <p className={styles.docMeta}>
                                                {doc.metadata?.wordCount || 0} palabras • 
                                                {new Date(doc.createdAt).toLocaleDateString('es-ES')}
                                            </p>
                                        </div>
                                        <div className={styles.docActions}>
                                            <span className={styles.openIcon}>→</span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TextEditor;
