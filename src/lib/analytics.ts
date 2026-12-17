import { contact, inboxes } from "../data/contact.ts";

/**
 * Analytics helpers kept free of the PostHog browser bundle so the test suite
 * can read them directly (the same split as robots.ts, images.ts and llms.ts).
 *
 * The site is a static marketing site with no accounts, forms or logins, so
 * visitors are never identified: pageviews and lead clicks are anonymous.
 * `lead_click` is the event that maps a visitor's action to an enquiry route
 * the business cares about.
 */
export type LeadMethod =
  | "phone"
  | "email_estimating"
  | "email_service"
  | "email_other"
  | "capability_statement"
  | "careers"
  | "linkedin";

export type LeadEvent = {
  event: "lead_click";
  properties: {
    method: LeadMethod;
    source_path: string;
  };
};

/**
 * Which lead route an anchor's href opens, or null when it is ordinary
 * navigation. Every fact that identifies the target comes from `data/contact`,
 * so a changed inbox or careers URL cannot silently stop being measured.
 */
export function leadMethodForHref(href: string): LeadMethod | null {
  const value = href.trim();
  const lower = value.toLowerCase();

  if (lower.startsWith("tel:")) return "phone";

  if (lower.startsWith("mailto:")) {
    const address = decodeURIComponent(value.slice("mailto:".length).split("?")[0])
      .trim()
      .toLowerCase();
    const estimating = inboxes.find((inbox) => inbox.intent === "start")?.address.toLowerCase();
    const service = inboxes.find((inbox) => inbox.intent === "service")?.address.toLowerCase();
    if (estimating && address === estimating) return "email_estimating";
    if (service && address === service) return "email_service";
    return "email_other";
  }

  if (/\.pdf(?:[?#]|$)/i.test(value)) return "capability_statement";

  if (value.startsWith(contact.careersUrl)) return "careers";

  if (value === contact.linkedin || value.startsWith(`${contact.linkedin}?`)) {
    return "linkedin";
  }

  return null;
}

/** The PostHog event for a click on `href`, or null when it is not a lead route. */
export function leadEventForHref(href: string, sourcePath: string): LeadEvent | null {
  const method = leadMethodForHref(href);
  if (!method) return null;
  return {
    event: "lead_click",
    properties: { method, source_path: sourcePath },
  };
}

/**
 * The small inline script rendered into the production document head. It is
 * generated here so the token, host and lead-click targets are passed from the
 * data modules once, and no PostHog browser bundle is emitted into builds
 * that have no analytics configuration (dev, UAT and previews).
 *
 * The loader is PostHog's standard snippet: it creates the queued `posthog`
 * stub, loads the SDK from the region's assets host, and initialises it with
 * pageviews captured manually so Next's client-side route changes count.
 *
 * Loading is deferred until a couple of seconds after the page load, or the
 * first interaction, so analytics never competes with the first paint or LCP.
 * Lead clicks are queued from the moment the document parses and flushed once
 * PostHog is ready, and unused PostHog features (surveys, dead clicks, web
 * vitals, flag evaluation, heatmaps and conversations) are switched off so
 * their bundles are never fetched.
 */
export function buildAnalyticsScript({ token, host }: { token: string; host: string }): string {
  const estimating =
    inboxes.find((inbox) => inbox.intent === "start")?.address.toLowerCase() ?? "";
  const service =
    inboxes.find((inbox) => inbox.intent === "service")?.address.toLowerCase() ?? "";
  const targets = JSON.stringify({
    estimating,
    service,
    careers: contact.careersUrl,
    linkedin: contact.linkedin,
  }).replace(/</g, "\\u003c");
  const config = JSON.stringify({
    token,
    host,
    uiHost: host.includes("//eu.") ? "https://eu.posthog.com" : "https://us.posthog.com",
  }).replace(/</g, "\\u003c");

  return `(function(){
  var cfg = ${config};
  var targets = ${targets};
  var started = false;
  var ready = false;
  var queued = [];
  function leadMethod(href){
    var value = String(href).trim(), lower = value.toLowerCase();
    if (lower.indexOf("tel:") === 0) return "phone";
    if (lower.indexOf("mailto:") === 0) {
      var address = value.slice(7).split("?")[0].trim().toLowerCase();
      try { address = decodeURIComponent(address); } catch (e) {}
      if (targets.estimating && address === targets.estimating) return "email_estimating";
      if (targets.service && address === targets.service) return "email_service";
      return "email_other";
    }
    if (/\\.pdf(?:[?#]|$)/i.test(value)) return "capability_statement";
    if (value.indexOf(targets.careers) === 0) return "careers";
    if (value === targets.linkedin || value.indexOf(targets.linkedin + "?") === 0) return "linkedin";
    return null;
  }
  function captureLead(payload){
    if (ready) posthog.capture("lead_click", payload);
    else queued.push(payload);
  }
  document.addEventListener("click", function(event){
    var target = event.target;
    if (!target || typeof target.closest !== "function") return;
    var anchor = target.closest("a[href]");
    if (!anchor) return;
    var method = leadMethod(anchor.getAttribute("href") || "");
    if (method) captureLead({ method: method, source_path: window.location.pathname });
  }, true);

  var triggers = ["pointerdown", "keydown", "touchstart", "scroll"];
  function cleanup(){
    triggers.forEach(function(name){ window.removeEventListener(name, onTrigger, true); });
  }
  function onTrigger(){
    cleanup();
    start();
  }
  function start(){
    if (started) return;
    started = true;
    cleanup();
    !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagPayload isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSurveysLoaded onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey canRenderSurveyAsync identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug getPageViewId".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
    posthog.init(cfg.token, {
      api_host: cfg.host,
      ui_host: cfg.uiHost,
      defaults: "2026-08-30",
      capture_pageview: false,
      capture_pageleave: true,
      person_profiles: "identified_only",
      autocapture: true,
      respect_dnt: true,
      disable_session_recording: false,
      session_recording: { maskAllInputs: true },
      disable_surveys: true,
      capture_dead_clicks: false,
      capture_performance: { web_vitals: false, network_timing: true },
      advanced_disable_feature_flags: true,
      capture_heatmaps: false,
      disable_conversations: true
    });
    var lastPage = null;
    function capturePageview(){
      var current = window.location.pathname + window.location.search;
      if (current === lastPage) return;
      lastPage = current;
      posthog.capture("$pageview");
    }
    capturePageview();
    ["pushState","replaceState"].forEach(function(method){
      var original = history[method];
      if (typeof original === "function") {
        history[method] = function(){
          var result = original.apply(this, arguments);
          setTimeout(capturePageview, 0);
          return result;
        };
      }
    });
    window.addEventListener("popstate", capturePageview);
    ready = true;
    queued.splice(0).forEach(function(payload){ captureLead(payload); });
  }

  function schedule(){
    if (started) return;
    setTimeout(function(){
      if (started) return;
      if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(function(){ start(); }, { timeout: 1000 });
      } else {
        start();
      }
    }, 2500);
  }
  triggers.forEach(function(name){
    window.addEventListener(name, onTrigger, { capture: true, passive: true });
  });
  window.addEventListener("load", schedule, { once: true });
  if (document.readyState === "complete") schedule();
})();`;
}
