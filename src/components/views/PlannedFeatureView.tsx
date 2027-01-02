"use client";

import { Clock } from "lucide-react";
import { PageHeader } from "@/components/crm/PageHeader";
import { StatusBadge } from "@/components/crm/StatusBadge";
import { EmptyState } from "@/components/crm/States";

interface PlannedFeatureViewProps {
  group: string;
  title: string;
  description: string;
}

export function PlannedFeatureView({ group, title, description }: PlannedFeatureViewProps) {
  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={description}
        breadcrumbs={[{ label: group }, { label: title }]}
        actions={<StatusBadge tone="warning">Planned Feature</StatusBadge>}
      />
      <EmptyState
        icon={<Clock className="h-6 w-6 text-amber-400" />}
        title={`${title} is planned`}
        description="This module is part of the VK Publications CRM roadmap. Backend API endpoints for this section are not yet implemented, so no placeholder or fabricated data is displayed."
      />
    </div>
  );
}
