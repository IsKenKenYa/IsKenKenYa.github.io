import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App, { type PreloadedRouteComponents } from './App';
import LandingWorks from './components/LandingWorks';
import ProjectDetailView from './components/ProjectDetailView';
import ResumeGameWorld from './components/ResumeGameWorld';
import ResumeView from './components/ResumeView';
import TvWorld from './components/TvWorld';

const PRELOADED: PreloadedRouteComponents = {
  LandingWorks,
  ResumeView,
  ProjectDetailView,
  ResumeGameWorld,
  TvWorld,
};

export function renderRoute(url: string): string {
  return renderToString(
    <StrictMode>
      <App initialPath={url} preloaded={PRELOADED} />
    </StrictMode>,
  );
}
