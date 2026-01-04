// Modern Modal Confirmation System
class ConfirmModal {
    constructor() {
        this.createModal();
    }

    createModal() {
        // Remove existing modal if any
        const existing = document.getElementById('confirmModal');
        if (existing) existing.remove();

        const modal = document.createElement('div');
        modal.id = 'confirmModal';
        modal.innerHTML = `
            <div class="modal-overlay" id="modalOverlay">
                <div class="modal-container">
                    <div class="modal-header">
                        <i class="modal-icon fas fa-exclamation-triangle"></i>
                        <h3 class="modal-title" id="modalTitle">Confirm Action</h3>
                    </div>
                    <div class="modal-body">
                        <p class="modal-message" id="modalMessage"></p>
                    </div>
                    <div class="modal-footer">
                        <button class="modal-btn modal-btn-cancel" id="modalCancel">
                            <i class="fas fa-times"></i> Cancel
                        </button>
                        <button class="modal-btn modal-btn-confirm" id="modalConfirm">
                            <i class="fas fa-check"></i> Confirm
                        </button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        // Add styles
        this.addStyles();
    }

    addStyles() {
        if (document.getElementById('modalStyles')) return;

        const style = document.createElement('style');
        style.id = 'modalStyles';
        style.textContent = `
            .modal-overlay {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.7);
                backdrop-filter: blur(8px);
                display: none;
                align-items: center;
                justify-content: center;
                z-index: 10000;
                opacity: 0;
                animation: fadeIn 0.2s ease forwards;
            }

            @keyframes fadeIn {
                to { opacity: 1; }
            }

            @keyframes slideUp {
                from {
                    transform: translateY(30px);
                    opacity: 0;
                }
                to {
                    transform: translateY(0);
                    opacity: 1;
                }
            }

            .modal-container {
                background: var(--card-bg, #1a1a2e);
                border: 1px solid var(--border-color, rgba(139, 92, 246, 0.2));
                border-radius: 1.5rem;
                padding: 2rem;
                max-width: 500px;
                width: 90%;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
                animation: slideUp 0.3s ease;
            }

            .modal-header {
                display: flex;
                align-items: center;
                gap: 1rem;
                margin-bottom: 1.5rem;
            }

            .modal-icon {
                font-size: 2rem;
                color: #f59e0b;
            }

            .modal-icon.danger {
                color: #ef4444;
            }

            .modal-title {
                font-size: 1.5rem;
                font-weight: 600;
                color: var(--text-primary, #fff);
                margin: 0;
            }

            .modal-body {
                margin-bottom: 2rem;
            }

            .modal-message {
                color: var(--text-muted, #a0a0a0);
                font-size: 1rem;
                line-height: 1.6;
                margin: 0;
            }

            .modal-footer {
                display: flex;
                gap: 1rem;
                justify-content: flex-end;
            }

            .modal-btn {
                padding: 0.75rem 1.5rem;
                border-radius: 0.75rem;
                font-weight: 500;
                font-size: 0.95rem;
                cursor: pointer;
                transition: all 0.3s ease;
                border: none;
                display: flex;
                align-items: center;
                gap: 0.5rem;
            }

            .modal-btn-cancel {
                background: rgba(107, 114, 128, 0.1);
                color: #9ca3af;
                border: 1px solid rgba(107, 114, 128, 0.3);
            }

            .modal-btn-cancel:hover {
                background: rgba(107, 114, 128, 0.2);
                transform: translateY(-2px);
            }

            .modal-btn-confirm {
                background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
                color: white;
                border: 1px solid rgba(239, 68, 68, 0.3);
            }

            .modal-btn-confirm:hover {
                transform: translateY(-2px);
                box-shadow: 0 10px 25px rgba(239, 68, 68, 0.3);
            }

            .modal-btn:active {
                transform: translateY(0);
            }

            @media (max-width: 640px) {
                .modal-container {
                    padding: 1.5rem;
                }

                .modal-footer {
                    flex-direction: column-reverse;
                }

                .modal-btn {
                    width: 100%;
                    justify-content: center;
                }
            }
        `;
        document.head.appendChild(style);
    }

    show(options = {}) {
        return new Promise((resolve) => {
            const {
                title = 'Confirm Action',
                message = 'Are you sure?',
                confirmText = 'Confirm',
                cancelText = 'Cancel',
                danger = false
            } = options;

            const overlay = document.getElementById('modalOverlay');
            const titleEl = document.getElementById('modalTitle');
            const messageEl = document.getElementById('modalMessage');
            const confirmBtn = document.getElementById('modalConfirm');
            const cancelBtn = document.getElementById('modalCancel');
            const icon = overlay.querySelector('.modal-icon');

            if (!overlay || !confirmBtn || !cancelBtn) {
                console.error('Modal elements not found!');
                resolve(false);
                return;
            }

            // Set content
            titleEl.textContent = title;
            messageEl.textContent = message;
            confirmBtn.innerHTML = `<i class="fas fa-check"></i> ${confirmText}`;
            cancelBtn.innerHTML = `<i class="fas fa-times"></i> ${cancelText}`;

            // Set danger mode
            if (danger) {
                icon.classList.add('danger');
                icon.className = 'modal-icon fas fa-exclamation-circle danger';
            } else {
                icon.classList.remove('danger');
                icon.className = 'modal-icon fas fa-exclamation-triangle';
            }

            // Cleanup function
            const cleanup = () => {
                overlay.style.display = 'none';
                // Remove all event listeners
                const newConfirmBtn = confirmBtn.cloneNode(true);
                const newCancelBtn = cancelBtn.cloneNode(true);
                confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
                cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);
            };

            // Handle confirm
            const handleConfirm = (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Confirm clicked');
                cleanup();
                resolve(true);
            };

            // Handle cancel
            const handleCancel = (e) => {
                if (e) {
                    e.preventDefault();
                    e.stopPropagation();
                }
                console.log('Cancel clicked');
                cleanup();
                resolve(false);
            };

            // Handle overlay click (close on outside click)
            const handleOverlayClick = (e) => {
                if (e.target === overlay) {
                    handleCancel(e);
                }
            };

            // Handle escape key
            const handleEscape = (e) => {
                if (e.key === 'Escape') {
                    handleCancel(e);
                }
            };

            // Show modal
            overlay.style.display = 'flex';

            // Add event listeners with immediate effect
            setTimeout(() => {
                confirmBtn.addEventListener('click', handleConfirm, { once: true });
                cancelBtn.addEventListener('click', handleCancel, { once: true });
                overlay.addEventListener('click', handleOverlayClick, { once: true });
                document.addEventListener('keydown', handleEscape, { once: true });
            }, 0);
        });
    }
}

// Create global instance
const confirmModal = new ConfirmModal();

// Global helper function
window.showConfirm = (options) => confirmModal.show(options);
