import type { ConfigType } from '@plone/registry';
import { describe, expect, it } from 'vitest';
import installViews from './views';
import { AttendeeView } from '../components/Attendee/AttendeeView';
import { LightningTalksView } from '../components/Views/LightningTalksView';
import { PresenterView } from '../components/Views/PresenterView';
import { SessionView } from '../components/Views/SessionView';
import { SlotView } from '../components/Views/SlotView';
import { SponsorView } from '../components/Views/SponsorView';

describe('installViews', () => {
  it('maps each content type of the tech event to its view', () => {
    const config = {
      views: { contentTypesViews: {} },
    } as unknown as ConfigType;
    installViews(config);
    const views = config.views.contentTypesViews;

    expect(views.Attendee).toBe(AttendeeView);
    expect(views.Presenter).toBe(PresenterView);
    expect(views.Sponsor).toBe(SponsorView);
    expect(views.LightningTalks).toBe(LightningTalksView);
    for (const type of ['Keynote', 'OpenSpace', 'Talk', 'Training']) {
      expect(views[type]).toBe(SessionView);
    }
    for (const type of ['Break', 'Meeting', 'Slot']) {
      expect(views[type]).toBe(SlotView);
    }
  });

  it('keeps the views that were installed before it', () => {
    const File = () => null;
    const config = {
      views: { contentTypesViews: { File } },
    } as unknown as ConfigType;
    installViews(config);
    expect(config.views.contentTypesViews.File).toBe(File);
  });
});
