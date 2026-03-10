"use client";

import React, { useState } from 'react';
import { motion } from 'motion/react';
import ButtonShowcase from '../components/ButtonShowcase';
import AlertShowcase from '../components/AlertShowcase';
import AlertMessageShowcase from '../components/AlertMessageShowcase';
import AvatarShowcase from '../components/AvatarShowcase';
import ChipsShowcase from '../components/ChipsShowcase';
import ColorShowcase from '../components/ColorShowcase';
import ListItemShowcase from '../components/ListItemShowcase';
import TasksShowcase from '../components/TasksShowcase';

interface ComponentSection {
  id: string;
  title: string;
  description: string;
  component: React.ReactNode;
}

export default function UIShowcasePage() {
  const [activeSection, setActiveSection] = useState<string>('all');

  const sections: ComponentSection[] = [
    {
      id: 'colors',
      title: 'Color System',
      description: 'Wise design system color palette including brand colors, neutrals, and semantic colors',
      component: <ColorShowcase />
    },
    {
      id: 'buttons',
      title: 'Buttons',
      description: 'Interactive buttons in various sizes, states, and variants',
      component: <ButtonShowcase />
    },
    {
      id: 'alerts',
      title: 'Alert Banners',
      description: 'Full-width alert banners for important notifications and system messages',
      component: <AlertShowcase />
    },
    {
      id: 'alert-messages',
      title: 'Alert Messages',
      description: 'Inline alert messages for contextual feedback and information',
      component: <AlertMessageShowcase />
    },
    {
      id: 'avatars',
      title: 'Avatars',
      description: 'User avatars with initials, images, and badge support',
      component: <AvatarShowcase />
    },
    {
      id: 'chips',
      title: 'Chips',
      description: 'Compact elements for tags, filters, and selections',
      component: <ChipsShowcase />
    },
    {
      id: 'list-items',
      title: 'List Items',
      description: 'Flexible list item components with avatars, badges, and actions',
      component: <ListItemShowcase />
    },
    {
      id: 'tasks',
      title: 'Tasks',
      description: 'Task list components with checkboxes and completion states',
      component: <TasksShowcase />
    }
  ];

  const filteredSections = activeSection === 'all'
    ? sections
    : sections.filter(s => s.id === activeSection);

  return (
    <div className="min-h-screen bg-wise-background-screen">
      {/* Header */}
      <div className="bg-wise-interactive-primary sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="font-wise text-5xl uppercase font-extrabold text-wise-content-primary mb-3">
              UI Components
            </h1>
            <p className="text-wise-content-secondary text-lg">
              Wise design system component library
            </p>
          </motion.div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white border-b border-wise-border-neutral sticky top-[120px] z-30">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            <button
              onClick={() => setActiveSection('all')}
              className={`px-4 py-2 rounded-full font-semibold text-sm transition-colors whitespace-nowrap ${
                activeSection === 'all'
                  ? 'bg-wise-interactive-primary text-white'
                  : 'bg-wise-interactive-neutral-grey text-wise-content-secondary hover:bg-wise-interactive-neutral-grey-mid'
              }`}
            >
              All Components
            </button>
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`px-4 py-2 rounded-full font-semibold text-sm transition-colors whitespace-nowrap ${
                  activeSection === section.id
                    ? 'bg-wise-interactive-primary text-white'
                    : 'bg-wise-interactive-neutral-grey text-wise-content-secondary hover:bg-wise-interactive-neutral-grey-mid'
                }`}
              >
                {section.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="space-y-20">
          {filteredSections.map((section, index) => (
            <motion.section
              key={section.id}
              id={section.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="scroll-mt-32"
            >
              {/* Section Header */}
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-wise-content-primary mb-3">
                  {section.title}
                </h2>
                <p className="text-wise-content-secondary text-lg">
                  {section.description}
                </p>
              </div>

              {/* Section Content */}
              <div className="bg-white rounded-3xl border border-wise-border-neutral p-8 shadow-sm">
                {section.component}
              </div>
            </motion.section>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="bg-wise-background-elevated border-t border-wise-border-neutral mt-20">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <p className="text-wise-content-primary font-semibold mb-1">Wise Design System</p>
              <p className="text-wise-content-tertiary text-sm">
                Component library for Wise prototypes and demos
              </p>
            </div>
            <div className="flex gap-4">
              <a
                href="/prototypes"
                className="px-4 py-2 bg-wise-interactive-primary text-white rounded-full font-semibold text-sm hover:opacity-90 transition-opacity"
              >
                View Prototypes
              </a>
              <a
                href="/"
                className="px-4 py-2 bg-wise-interactive-neutral-grey text-wise-content-primary rounded-full font-semibold text-sm hover:bg-wise-interactive-neutral-grey-mid transition-colors"
              >
                Home
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
