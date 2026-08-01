"use client";

import {
  Package,
  ShoppingBag,
  Users,
  DollarSign,
  AlertTriangle,
  Tags,
  Clock,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { AdminStat } from "@/app/types/admin";

const iconMap: Record<string, any> = {
  package: Package,
  "shopping-bag": ShoppingBag,
  users: Users,
  dollar: DollarSign,
  "alert-triangle": AlertTriangle,
  tags: Tags,
  clock: Clock,
  "check-circle": CheckCircle2,
};

export default function StatCard({ stat }: { stat: AdminStat }) {
  const Icon = iconMap[stat.iconName] || Package;

  return (
    <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 flex flex-col justify-between transition hover:shadow-lg">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          {stat.label}
        </span>
        <div className={`p-3 rounded-2xl border ${stat.bgColor}`}>
          <Icon size={22} />
        </div>
      </div>

      <div className="mt-4">
        <h3 className="text-3xl font-black text-slate-900 tracking-tight">
          {stat.value}
        </h3>

        <div className="flex items-center gap-1.5 mt-2 text-xs font-semibold">
          {stat.isPositive ? (
            <TrendingUp size={14} className="text-emerald-600" />
          ) : (
            <TrendingDown size={14} className="text-amber-600" />
          )}
          <span className={stat.isPositive ? "text-emerald-600" : "text-amber-600"}>
            {stat.change}
          </span>
          <span className="text-slate-400 font-normal">vs mes anterior</span>
        </div>
      </div>
    </div>
  );
}
