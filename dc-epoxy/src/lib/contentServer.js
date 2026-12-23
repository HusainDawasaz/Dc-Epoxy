import { createServerSupabase } from './supabaseServer.js';
import { sanitizeMediaUrl } from './sanitize.js';

export const DEFAULT_SERVICES = [
  {
    id: 'svc-1',
    title: 'Garage Epoxy',
    description: 'Durable, stain- and hot-tire-resistant epoxy floor coatings tailored for Dubai villa and residential garages.',
    image_url: '/images/services/garage.jpg',
    tag: 'Residential',
  },
  {
    id: 'svc-2',
    title: 'Metallic Epoxy',
    description: 'Seamless 3D liquid-glass metallic epoxy systems swirling with bronze, copper, and obsidian depth for villas and showrooms.',
    image_url: '/images/services/metallic.jpg',
    tag: 'Luxury',
  },
  {
    id: 'svc-3',
    title: 'Flake Flooring',
    description: 'Textured, slip-resistant micro-flake resin floors engineered for high-traffic utility rooms, patios, and studios.',
    image_url: '/images/services/flake.jpg',
    tag: 'Slip-Resistant',
  },
  {
    id: 'svc-4',
    title: 'Commercial Coating',
    description: 'Mirror-gloss, hard-wearing self-leveling epoxy for automotive showrooms, executive lobbies, and luxury retail.',
    image_url: '/images/services/commercial.jpg',
    tag: 'Commercial',
  },
  {
    id: 'svc-5',
    title: 'Industrial Flooring',
    description: 'Chemical- and forklift-resistant heavy-duty polyurethane and epoxy coatings for UAE warehouses and factories.',
    image_url: '/images/services/industrial.jpg',
    tag: 'Heavy Duty',
  },
  {
    id: 'svc-6',
    title: 'Healthcare Flooring',
    description: 'Seamless, anti-microbial coved resin floors built for clinics, laboratories, and food-grade facilities.',
    image_url: '/images/services/healthcare.jpg',
    tag: 'Hygienic',
  },
];

export const DEFAULT_PROJECTS = [
  {
    id: 'proj-1',
    title: 'Palm Jumeirah Villa Garage',
    location: 'Dubai',
    service_type: 'Garage Epoxy',
    image_url: '/images/projects/project1.jpg',
    description: 'Complete concrete grind and durable graphite garage epoxy overhaul with warm LED-reactive bronze accents.',
    featured: true,
  },
  {
    id: 'proj-2',
    title: 'Al Quoz Automotive Showroom',
    location: 'Dubai',
    service_type: 'Metallic Epoxy',
    image_url: '/images/projects/project2.jpg',
    description: 'High-gloss obsidian self-leveling showroom floor engineered for heavy vehicles and gallery lighting.',
    featured: true,
  },
  {
    id: 'proj-3',
    title: 'JAFZA Logistics Warehouse',
    location: 'Jebel Ali, Dubai',
    service_type: 'Industrial Flooring',
    image_url: '/images/projects/project3.jpg',
    description: 'Heavy-duty satin industrial coating with safety-yellow aisle striping and dust-proof sealing.',
    featured: true,
  },
  {
    id: 'proj-4',
    title: 'Dubai Hills Residence',
    location: 'Dubai',
    service_type: 'Metallic Epoxy',
    image_url: '/images/projects/project4.jpg',
    description: 'Seamless warm-sand architectural resin floor connecting minimalist living interiors to desert gardens.',
    featured: false,
  },
  {
    id: 'proj-5',
    title: 'Business Bay Executive Lobby',
    location: 'Dubai',
    service_type: 'Commercial Coating',
    image_url: '/images/projects/project5.jpg',
    description: 'Smoked-bronze satin epoxy lobby engineered for high daily footfall and low-maintenance sheen.',
    featured: false,
  },
  {
    id: 'proj-6',
    title: 'Sharjah Hygienic Facility',
    location: 'Sharjah',
    service_type: 'Healthcare Flooring',
    image_url: '/images/projects/project6.jpg?v=2',
    description: 'Anti-microbial seamless coved resin floor with stainless floor drains for cleanroom and food-grade sanitation.',
    featured: false,
  },
];

export const DEFAULT_TESTIMONIALS = [
  {
    id: 'test-1',
    quote: 'DC-EPOXY transformed our entire showroom floor in 2 days. The metallic finish is absolutely breathtaking.',
    author_name: 'Ahmed Al-Rashid',
    author_location: 'Showroom Owner · Dubai',
  },
  {
    id: 'test-2',
    quote: 'The most professional flooring team we have worked with. On time, immaculate finish, and our garage looks like a gallery.',
    author_name: 'Sarah Mitchell',
    author_location: 'Villa Owner · Abu Dhabi',
  },
  {
    id: 'test-3',
    quote: 'Thorough diamond grinding, clear schedule, and zero dust left behind. Our warehouse aisles look brand new.',
    author_name: 'Ravi Kumar',
    author_location: 'Facility Manager · Sharjah',
  },
];

export const DEFAULT_PROCESS_STEPS = [
  {
    id: 'proc-1',
    step_number: 1,
    phase: 'ASSESS',
    title: 'Site Survey & Consultation',
    description: 'We visit your site across the UAE, measure floor area, test moisture levels, and recommend the right resin system.',
    specs: ['Area mapping', 'Slab condition check', 'Moisture reading'],
  },
  {
    id: 'proc-2',
    step_number: 2,
    phase: 'PREPARE',
    title: 'Diamond Grinding & Repair',
    description: 'Industrial diamond grinding, vacuum dust extraction, crack chasing, and priming create a rock-solid bond.',
    specs: ['CSP 2–3 profile', 'HEPA dust extraction', 'Crack & joint repair'],
  },
  {
    id: 'proc-3',
    step_number: 3,
    phase: 'APPLY',
    title: 'Precision Epoxy Application',
    description: 'Certified applicators install each base, design, and UV-stable topcoat to exact thickness and mix ratios.',
    specs: ['Epoxy primer', 'Pigmented build coat', 'UV-stable topcoat'],
  },
  {
    id: 'proc-4',
    step_number: 4,
    phase: 'DELIVER',
    title: 'Curing & Quality Handover',
    description: 'Full curing control, gloss and thickness verification, and care instructions before final handover.',
    specs: ['~24h foot traffic', '5–7 day full cure', 'Care guide handover'],
  },
];

export const DEFAULT_BEFORE_AFTER = [
  {
    id: 'ba-1',
    title: 'Luxury Villa Garage',
    location: 'Dubai Hills Estate',
    service: 'Metallic Epoxy',
    before_image_url: '/images/before-after/garage-before.jpg?v=2',
    after_image_url: '/images/before-after/garage-after.jpg?v=2',
    before_label: 'Before',
    after_label: 'After',
    before_detail: 'Raw dusty concrete slab',
    after_detail: 'Obsidian copper metallic epoxy',
  },
  {
    id: 'ba-2',
    title: 'Commercial Showroom',
    location: 'Business Bay, Dubai',
    service: 'Commercial Coating',
    before_image_url: '/images/before-after/showroom-before.jpg?v=2',
    after_image_url: '/images/before-after/showroom-after.jpg?v=2',
    before_label: 'Before',
    after_label: 'After',
    before_detail: 'Worn unfinished concrete screed',
    after_detail: 'High-gloss charcoal showroom epoxy',
  },
  {
    id: 'ba-3',
    title: 'Industrial Warehouse',
    location: 'Al Quoz, Dubai',
    service: 'Industrial Flooring',
    before_image_url: '/images/before-after/warehouse-before.jpg?v=2',
    after_image_url: '/images/before-after/warehouse-after.jpg?v=2',
    before_label: 'Before',
    after_label: 'After',
    before_detail: 'Pitted, oil-stained bare concrete',
    after_detail: 'Heavy-duty epoxy + safety striping',
  },
];

export const DEFAULT_SETTINGS = {
  id: 1,
  hero_heading: 'Transform Your Floor. Elevate.',
  hero_description: 'Precision-applied epoxy and resin floor systems for garages, showrooms, villas and industrial spaces across Dubai & the UAE.',
  hero_image_url: '/images/dc-epoxy-hero.jpg',
  hero_video_url: '',
  contact_email: 'info@dc-epoxy.com',
  instagram_url: 'https://www.instagram.com/dc_epoxy_/',
  seo_title: 'Epoxy Flooring Dubai & UAE',
  seo_description: 'Premium epoxy flooring in Dubai, Abu Dhabi, Sharjah, Ajman and across the UAE. Free site survey for villa garages, showrooms, and warehouses.',
  primary_color: '#93561f',
  bg_color: '#f7f5f1',
  text_color: '#171716',
  show_before_after: true,
  show_testimonials: true,
  show_process: true,
};

function cleanBrandText(str) {
  if (!str) return str;
  return String(str).replace(/Dubai\s+Coatings[-–\s]+EPOXY/gi, 'DC-EPOXY');
}

const SHORT_SERVICE_TAGS = {
  'garage epoxy': 'Residential',
  'metallic epoxy': 'Luxury',
  'flake flooring': 'Slip-Resistant',
  'commercial coating': 'Commercial',
  'industrial flooring': 'Heavy Duty',
  'healthcare flooring': 'Hygienic',
};

const DEFAULT_PHASES = ['ASSESS', 'PREPARE', 'APPLY', 'DELIVER'];

/**
 * Fetch public site content on the server so pages render complete SSR HTML
 * and avoid the 12-request client-side Supabase waterfall.
 */
export async function getSiteContent() {
  const supabase = createServerSupabase({ useServiceRole: false });
  if (!supabase) {
    return {
      settings: DEFAULT_SETTINGS,
      services: DEFAULT_SERVICES,
      projects: DEFAULT_PROJECTS,
      testimonials: DEFAULT_TESTIMONIALS,
      processSteps: DEFAULT_PROCESS_STEPS,
      beforeAfter: DEFAULT_BEFORE_AFTER,
    };
  }

  try {
    const [settingsRes, servicesRes, projectsRes, testimonialsRes, processRes, baRes] = await Promise.all([
      supabase.from('settings').select('*').limit(1).maybeSingle(),
      supabase.from('services').select('*').order('sort_order', { ascending: true }),
      supabase.from('projects').select('*').order('sort_order', { ascending: true }),
      supabase.from('testimonials').select('*').order('sort_order', { ascending: true }),
      supabase.from('process_steps').select('*').order('sort_order', { ascending: true }),
      supabase.from('before_after').select('*').order('sort_order', { ascending: true }),
    ]);

    const rawSettings = settingsRes?.data || {};
    const settings = {
      ...DEFAULT_SETTINGS,
      ...rawSettings,
      hero_description: cleanBrandText(rawSettings.hero_description || DEFAULT_SETTINGS.hero_description),
      hero_image_url: sanitizeMediaUrl(rawSettings.hero_image_url, '/images/dc-epoxy-hero.jpg'),
      hero_video_url: sanitizeMediaUrl(rawSettings.hero_video_url, ''),
    };

    const services = (servicesRes?.data?.length ? servicesRes.data : DEFAULT_SERVICES).map((s, i) => {
      const key = String(s.title || '').trim().toLowerCase();
      return {
        ...s,
        tag: s.tag && s.tag.length <= 22 ? s.tag : SHORT_SERVICE_TAGS[key] || DEFAULT_SERVICES[i % DEFAULT_SERVICES.length].tag,
        image_url: sanitizeMediaUrl(s.image_url, DEFAULT_SERVICES[i % DEFAULT_SERVICES.length].image_url),
      };
    });

    const projects = (projectsRes?.data?.length ? projectsRes.data : DEFAULT_PROJECTS).map((p, i) => ({
      ...p,
      image_url: sanitizeMediaUrl(p.image_url, DEFAULT_PROJECTS[i % DEFAULT_PROJECTS.length].image_url),
    }));

    const testimonials = testimonialsRes?.data?.length ? testimonialsRes.data : DEFAULT_TESTIMONIALS;
    const processSteps = (processRes?.data?.length ? processRes.data : DEFAULT_PROCESS_STEPS).map((step, i) => ({
      ...step,
      phase: step.phase || DEFAULT_PHASES[i] || `STAGE ${i + 1}`,
      specs: Array.isArray(step.specs) ? step.specs : DEFAULT_PROCESS_STEPS[i]?.specs || [],
    }));

    const beforeAfter = (baRes?.data?.length ? baRes.data : DEFAULT_BEFORE_AFTER).map((item, i) => {
      const fb = DEFAULT_BEFORE_AFTER[i % DEFAULT_BEFORE_AFTER.length];
      return {
        ...item,
        before_image_url: sanitizeMediaUrl(item.before_image_url, fb.before_image_url),
        after_image_url: sanitizeMediaUrl(item.after_image_url, fb.after_image_url),
        before_label: 'Before',
        after_label: 'After',
        before_detail: item.before_detail || fb.before_detail || 'Raw concrete substrate',
        after_detail: item.after_detail || fb.after_detail || 'Finished epoxy coating',
      };
    });

    return { settings, services, projects, testimonials, processSteps, beforeAfter };
  } catch {
    return {
      settings: DEFAULT_SETTINGS,
      services: DEFAULT_SERVICES,
      projects: DEFAULT_PROJECTS,
      testimonials: DEFAULT_TESTIMONIALS,
      processSteps: DEFAULT_PROCESS_STEPS,
      beforeAfter: DEFAULT_BEFORE_AFTER,
    };
  }
}
