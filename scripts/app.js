/**
 * soyorin小看板 - 前端 JavaScript
 * 技术栈：HTML5 + CSS3 + Vanilla JavaScript + Python
 * 负责数据加载、渲染、交互等功能
 */

// ==================== 全局状态 ====================
const state = {
    projects: [],
    filteredProjects: [],
    currentCategory: 'all',
    searchQuery: '',
    isLoading: true
};

// ==================== 配置 ====================
const CONFIG = {
    dataPath: './data/projects.json',
    debounceTime: 300
};

// ==================== DOM 元素 ====================
const elements = {
    projectsGrid: null,
    loadingOverlay: null,
    emptyState: null,
    modalOverlay: null,
    modalContent: null,
    toastContainer: null,
    searchInput: null,
    filterTabs: null,
    totalProjects: null,
    totalExperiments: null,
    totalLift: null
};

// ==================== 工具函数 ====================

/**
 * 防抖函数
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * 格式化日期
 */
function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

/**
 * 获取分类图标
 */
function getCategoryIcon(category) {
    const icons = {
        'experiment': '🧪',
        'dashboard': '📊',
        'analysis': '🔍'
    };
    return icons[category] || '📁';
}

/**
 * 获取分类名称
 */
function getCategoryName(category) {
    const names = {
        'experiment': 'AB实验',
        'dashboard': '数据看板',
        'analysis': '专项分析'
    };
    return names[category] || '其他';
}

// ==================== 数据加载 ====================

/**
 * 加载项目数据
 */
async function loadProjects() {
    showLoading(true);
    
    try {
        const response = await fetch(CONFIG.dataPath);
        
        if (!response.ok) {
            throw new Error('数据加载失败');
        }
        
        const data = await response.json();
        state.projects = data.projects || [];
        state.filteredProjects = [...state.projects];
        
        // 更新统计数据
        updateSummary(data.summary);
        
        // 渲染项目
        renderProjects();
        
    } catch (error) {
        console.error('加载失败:', error);
        showError('数据加载失败，请先运行数据生成脚本');
        showEmptyState(true);
    } finally {
        showLoading(false);
    }
}

/**
 * 更新统计数据
 */
function updateSummary(summary) {
    if (elements.totalProjects) {
        elements.totalProjects.textContent = summary.total_projects || 0;
    }
    if (elements.totalExperiments) {
        elements.totalExperiments.textContent = summary.total_experiments || 0;
    }
    if (elements.totalLift) {
        elements.totalLift.textContent = summary.avg_lift || '0%';
    }
}

// ==================== 渲染函数 ====================

/**
 * 渲染项目列表
 */
function renderProjects() {
    if (!elements.projectsGrid) return;
    
    // 清空现有内容
    elements.projectsGrid.innerHTML = '';
    
    // 检查是否有数据
    if (state.filteredProjects.length === 0) {
        showEmptyState(true);
        return;
    }
    
    showEmptyState(false);
    
    // 渲染每个项目
    state.filteredProjects.forEach((project, index) => {
        const card = createProjectCard(project, index);
        elements.projectsGrid.appendChild(card);
    });
}

/**
 * 创建项目卡片
 */
function createProjectCard(project, index) {
    const card = document.createElement('div');
    card.className = 'project-card';
    card.style.animationDelay = `${index * 0.05}s`;
    
    // 获取主要指标
    const metricsArray = Object.entries(project.metrics).slice(0, 3);
    const firstMetric = metricsArray[0];
    const metricClass = firstMetric[1].value.startsWith('+') ? 'positive' : 
                        firstMetric[1].value.startsWith('-') ? 'negative' : '';
    
    card.innerHTML = `
        <div class="card-header">
		 <div class="card-category">
                <span>${getCategoryIcon(project.category)}</span>
                <span>${getCategoryName(project.category)}</span>
            </div>
            <h3 class="card-title">${escapeHtml(project.name)}</h3>
            <p class="card-date">${formatDate(project.date)}</p>
        </div>
        <div class="card-body">
            <p class="card-desc">${escapeHtml(project.desc)}</p>
            <div class="card-metrics">
                ${metricsArray.map(([key, metric]) => `
                    <div class="metric-item ${metric.value.startsWith('+') ? 'positive' : metric.value.startsWith('-') ? 'negative' : ''}">
                        <span class="metric-value">${escapeHtml(metric.value)}</span>
                        <span class="metric-label">${escapeHtml(metric.name)}</span>
                    </div>
                `).join('')}
            </div>
        </div>
        <div class="card-footer">
            <div class="card-tags">
                ${project.tags.slice(0, 3).map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}
            </div>
            <div class="card-action">
                <span>查看详情</span>
                <span>→</span>
            </div>
        </div>
    `;
    
    // 点击事件
    card.addEventListener('click', () => openModal(project));
    
    return card;
}

/**
 * 转义 HTML
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ==================== 弹窗功能 ====================

/**
 * 打开弹窗
 */
function openModal(project) {
    if (!elements.modalOverlay || !elements.modalContent) return;
    
    elements.modalContent.innerHTML = `
        <div class="modal-header">
            <button class="modal-close" onclick="closeModal()">✕</button>
            <h2 class="modal-title">${escapeHtml(project.name)}</h2>
        </div>
        <div class="modal-body">
            <div class="detail-section">
                <h3 class="detail-title">
                    <span class="detail-icon">📋</span>
                    基本信息
                </h3>
                <table class="detail-table">
                    <tr>
                        <th>类型</th>
                        <td>${getCategoryIcon(project.category)} ${getCategoryName(project.category)}</td>
                    </tr>
                    <tr>
                        <th>日期</th>
                        <td>${formatDate(project.date)}</td>
                    </tr>
                    <tr>
                        <th>状态</th>
                        <td>${project.status === 'completed' ? '✅ 已完成' : '🔄 进行中'}</td>
                    </tr>
                    <tr>
                        <th>描述</th>
                        <td>${escapeHtml(project.desc)}</td>
                    </tr>
                </table>
            </div>
            
            <div class="detail-section">
                <h3 class="detail-title">
                    <span class="detail-icon">📊</span>
                    核心指标
                </h3>
                <table class="detail-table">
                    ${Object.entries(project.metrics).map(([key, metric]) => `
                        <tr>
                            <th>${escapeHtml(metric.name)}</th>
                            <td style="font-weight: 600; color: var(--primary-purple);">${escapeHtml(metric.value)}</td>
                        </tr>
                    `).join('')}
                </table>
            </div>
            
            ${project.details ? `
                <div class="detail-section">
                    <h3 class="detail-title">
                        <span class="detail-icon">🔍</span>
                        详细信息
                    </h3>
                    <table class="detail-table">
                        ${Object.entries(project.details).map(([key, value]) => `
                            <tr>
							   <th>${escapeHtml(key.replace(/_/g, ' '))}</th>
                                <td>${escapeHtml(String(value))}</td>
                            </tr>
                        `).join('')}
                    </table>
                </div>
            ` : ''}
            
            <div class="detail-section">
                <h3 class="detail-title">
                    <span class="detail-icon">🏷️</span>
                    标签
                </h3>
                <div class="card-tags" style="padding: 0.5rem 0;">
                    ${project.tags.map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}
                </div>
            </div>
        </div>
    `;
    
    elements.modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

/**
 * 关闭弹窗
 */
function closeModal() {
    if (!elements.modalOverlay) return;
    
    elements.modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
}

// ==================== 筛选功能 ====================

/**
 * 按分类筛选
 */
function filterByCategory(category) {
    state.currentCategory = category;
    applyFilters();
    
    // 更新 Tab 状态
    if (elements.filterTabs) {
        elements.filterTabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.category === category);
        });
    }
}

/**
 * 应用筛选
 */
function applyFilters() {
    let filtered = [...state.projects];
    
    // 分类筛选
    if (state.currentCategory !== 'all') {
        filtered = filtered.filter(p => p.category === state.currentCategory);
    }
    
    // 搜索筛选
    if (state.searchQuery) {
        const query = state.searchQuery.toLowerCase();
        filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(query) ||
            p.desc.toLowerCase().includes(query) ||
            p.tags.some(t => t.toLowerCase().includes(query))
        );
    }
    
    state.filteredProjects = filtered;
    renderProjects();
}

/**
 * 搜索处理
 */
const handleSearch = debounce((query) => {
    state.searchQuery = query.trim();
    applyFilters();
}, CONFIG.debounceTime);

// ==================== UI 状态管理 ====================

/**
 * 显示/隐藏加载动画
 */
function showLoading(show) {
    state.isLoading = show;
    if (elements.loadingOverlay) {
        elements.loadingOverlay.classList.toggle('active', show);
    }
}

/**
 * 显示/隐藏空状态
 */
function showEmptyState(show) {
    if (elements.emptyState) {
        elements.emptyState.style.display = show ? 'block' : 'none';
    }
    if (elements.projectsGrid) {
        elements.projectsGrid.style.display = show ? 'none' : 'grid';
    }
}

/**
 * 显示错误
 */
function showError(message) {
    showToast(message, 'error');
}

/**
 * 显示 Toast
 */
function showToast(message, type = 'info') {
    if (!elements.toastContainer) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        'success': '✅',
        'error': '❌',
        'warning': '⚠️',
        'info': 'ℹ️'
    };
    
    toast.innerHTML = `
        <span class="toast-icon">${icons[type] || icons.info}</span>
        <span class="toast-message">${escapeHtml(message)}</span>
    `;
    
    elements.toastContainer.appendChild(toast);
    
    // 自动移除
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ==================== 生成示例数据 ====================

/**
 * 生成示例数据（浏览器端备用）
 */
async function generateSampleData() {
    showToast('请运行 Python 脚本生成数据', 'info');
    console.log('运行命令: python scripts/generate_data.py');
}

// ==================== 初始化 ====================

/**
 * 初始化 DOM 元素引用
 */
function initElements() {
    elements.projectsGrid = document.getElementById('projects-grid');
    elements.loadingOverlay = document.getElementById('loading');
	elements.emptyState = document.getElementById('empty-state');
    elements.modalOverlay = document.getElementById('modal-overlay');
    elements.modalContent = document.getElementById('modal-content');
    elements.toastContainer = document.getElementById('toast-container');
    elements.searchInput = document.getElementById('search-input');
    elements.filterTabs = document.querySelectorAll('.filter-tab');
    elements.totalProjects = document.getElementById('total-projects');
    elements.totalExperiments = document.getElementById('total-experiments');
    elements.totalLift = document.getElementById('total-lift');
}

/**
 * 绑定事件
 */
function bindEvents() {
    // 筛选 Tab 点击
    if (elements.filterTabs) {
        elements.filterTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                filterByCategory(tab.dataset.category);
            });
        });
    }
    
    // 搜索输入
    if (elements.searchInput) {
        elements.searchInput.addEventListener('input', (e) => {
            handleSearch(e.target.value);
        });
    }
    
    // 弹窗关闭
    if (elements.modalOverlay) {
        elements.modalOverlay.addEventListener('click', (e) => {
            if (e.target === elements.modalOverlay) {
                closeModal();
            }
        });
    }
    
    // ESC 关闭弹窗
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal();
        }
    });
}

/**
 * 主初始化函数
 */
function init() {
    console.log('🎨 soyorin小看板初始化...');
    
    // 初始化 DOM 引用
    initElements();
    
    // 绑定事件
    bindEvents();
    
    // 加载数据
    loadProjects();
    
    console.log('✅ 初始化完成');
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', init);

// 导出全局函数
window.closeModal = closeModal;
window.generateSampleData = generateSampleData;