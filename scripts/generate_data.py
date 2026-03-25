#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
soyorin小看板 - 数据生成脚本
生成示例数据作品集数据，支持命令行参数自定义
技术栈：HTML5 + CSS3 + Vanilla JavaScript + Python
"""

import json
import random
from datetime import datetime, timedelta
from pathlib import Path
import argparse

# 项目根目录
ROOT_DIR = Path(__file__).parent.parent
DATA_DIR = ROOT_DIR / "data"

# 示例数据模板
PROJECT_TEMPLATES = {
    "experiment": [
        {
            "name": "首页推荐算法优化",
            "desc": "通过优化推荐算法，提升用户点击率和停留时长",
            "metrics": {"lift": ("点击率", "+5.2%"), "pv": ("日均PV", "+12.3万"), "cv": ("转化率", "+3.1%")},
            "tags": ["推荐系统", "AB实验", "算法优化"]
        },
        {
            "name": "购物车改版实验",
            "desc": "优化购物车交互流程，降低用户流失率",
            "metrics": {"lift": ("转化率", "+8.7%"), "bounce": ("跳出率", "-15.3%"), "gmv": ("GMV", "+23.5万")},
            "tags": ["交互优化", "转化提升", "用户体验"]
        },
        {
            "name": "搜索结果页改版",
            "desc": "重新设计搜索结果页布局，提升搜索转化",
            "metrics": {"lift": ("CTR", "+6.8%"), "time": ("停留时长", "+18.5%"), "click": ("点击深度", "+22.1%")},
            "tags": ["搜索优化", "页面改版", "转化率"]
        }
    ],
    "dashboard": [
        {
            "name": "实时数据监控大屏",
            "desc": "构建实时数据监控体系，支撑业务决策",
            "metrics": {"users": ("日活用户", "125.6万"), "pv": ("PV/UV", "8.3"), "rt": ("实时在线", "3.2万")},
            "tags": ["实时监控", "数据大屏", "可视化"]
        },
        {
            "name": "经营分析看板",
            "desc": "多维度经营分析看板，支持业务复盘",
            "metrics": {"gmv": ("GMV", "1523万"), "order": ("订单量", "8.9万"), "aov": ("客单价", "171元")},
            "tags": ["经营分析", "BI看板", "数据产品"]
        }
    ],
    "analysis": [
        {
            "name": "用户流失预警分析",
            "desc": "基于机器学习构建用户流失预警模型",
            "metrics": {"accuracy": ("准确率", "89.2%"), "recall": ("召回率", "82.5%"), "save": ("挽回用户", "2341人")},
            "tags": ["用户分析", "机器学习", "预警模型"]
        },
        {
            "name": "商品推荐策略分析",
            "desc": "深度分析用户购买行为，优化推荐策略",
            "metrics": {"cvr": ("CVR提升", "+15.3%"), "revenue": ("收入增长", "+89万"), "click": ("点击率", "+8.7%")},
            "tags": ["推荐策略", "用户画像", "数据挖掘"]
        }
    ]
}

def generate_project_id():
    """生成唯一项目ID"""
    return f"proj_{datetime.now().strftime('%Y%m%d%H%M%S')}_{random.randint(1000, 9999)}"

def random_date(start_days_ago=365, end_days_ago=0):
    """生成随机日期"""
    start = datetime.now() - timedelta(days=start_days_ago)
    end = datetime.now() - timedelta(days=end_days_ago)
    delta = end - start
    random_days = random.randint(0, delta.days)
    return (start + timedelta(days=random_days)).strftime("%Y-%m-%d")

def generate_project(category, template):
    """根据模板生成项目数据"""
    project_id = generate_project_id()
    
    # 基础信息
    project = {
        "id": project_id,
        "category": category,
        "name": template["name"],
        "desc": template["desc"],
        "date": random_date(180, 30),
        "tags": template["tags"],
        "status": random.choice(["completed", "completed", "completed", "ongoing"])
    }
    
    # 指标数据
    metrics = {}
    for key, (name, value) in template["metrics"].items():
        metrics[key] = {
            "name": name,
            "value": value,
            "trend": "up" if value.startswith("+") or value.startswith("-") else "neutral"
        }
    project["metrics"] = metrics
    
    # 详细数据（用于弹窗展示）
    if category == "experiment":
        project["details"] = {
            "experiment_period": f"{random.randint(7, 21)}天",
            "sample_size": f"{random.randint(10000, 500000)}",
            "confidence": f"{random.uniform(90, 99):.1f}%",
            "variant_a": "对照组",
            "variant_b": "实验组",
            "conclusion": random.choice([
                "实验效果显著，建议全量上线",
                "效果符合预期，已推全",
                "需进一步优化后重新实验"
            ])
        }
    elif category == "dashboard":
        project["details"] = {
            "data_source": "Hive + MySQL + 实时流",
			  "refresh_rate": random.choice(["实时", "每小时", "每日"]),
            "users": f"{random.randint(50, 500)}人",
            "queries": f"{random.randint(1000, 10000)}次/日"
        }
    else:  # analysis
        project["details"] = {
            "methodology": random.choice(["机器学习", "统计分析", "A/B测试", "因果推断"]),
            "data_range": f"{random.randint(30, 365)}天",
            "records": f"{random.randint(100000, 10000000)}条",
            "deliverable": random.choice(["分析报告", "模型部署", "策略上线"])
        }
    
    return project

def generate_projects(count_per_category=5):
    """生成所有项目数据"""
    projects = []
    
    for category, templates in PROJECT_TEMPLATES.items():
        for _ in range(count_per_category):
            template = random.choice(templates)
            project = generate_project(category, template)
            projects.append(project)
    
    # 按日期排序
    projects.sort(key=lambda x: x["date"], reverse=True)
    
    return projects

def generate_summary(projects):
    """生成汇总数据"""
    total_projects = len(projects)
    total_experiments = len([p for p in projects if p["category"] == "experiment"])
    
    # 计算平均提升
    lifts = []
    for p in projects:
        if p["category"] == "experiment":
            for m in p["metrics"].values():
                if m["value"].startswith("+"):
                    try:
                        lift = float(m["value"].replace("%", "").replace("+", ""))
                        lifts.append(lift)
                    except:
                        pass
    
    avg_lift = f"{sum(lifts) / len(lifts):.1f}%" if lifts else "0%"
    
    return {
        "total_projects": total_projects,
        "total_experiments": total_experiments,
        "avg_lift": avg_lift,
        "last_updated": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }

def main():
    parser = argparse.ArgumentParser(description="生成数据作品集示例数据")
    parser.add_argument("-n", "--number", type=int, default=5, help="每个分类生成的项目数量")
    parser.add_argument("-o", "--output", type=str, default="projects.json", help="输出文件名")
    parser.add_argument("--seed", type=int, default=None, help="随机种子（用于复现）")
    args = parser.parse_args()
    
    # 设置随机种子
    if args.seed is not None:
        random.seed(args.seed)
    
    # 确保数据目录存在
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    
    # 生成数据
    print(f"🎨 正在生成数据（每类 {args.number} 个项目）...")
    projects = generate_projects(args.number)
    summary = generate_summary(projects)
    
    # 保存数据
    output_data = {
        "summary": summary,
        "projects": projects
    }
    
    output_path = DATA_DIR / args.output
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(output_data, f, ensure_ascii=False, indent=2)
    
    print(f"✅ 数据生成完成！")
    print(f"   📁 文件位置: {output_path}")
    print(f"   📊 项目总数: {summary['total_projects']}")
    print(f"   🧪 实验数量: {summary['total_experiments']}")
    print(f"   📈 平均提升: {summary['avg_lift']}")

if __name__ == "__main__":
    main()