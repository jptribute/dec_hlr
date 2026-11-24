import React from 'react';
import {Composition} from 'remotion';
import {Title} from './Title';
import {SectionCard, MessageSlide, EndCard, NameLabel, NoteSlide, MemorialEnd} from './Cards';
import {WithDesign, Design} from './design';
import {Montage, Subtitles} from './Montage';
import {GoldTitle as FiftyTitle, GoldSection as FiftySection, GoldEnd as FiftyEnd} from './GoldenHour';

// Every composition takes the timeline's `design` (palette, fonts) plus its slide props.
// render.mjs passes durationInFrames from the timeline item.
type WithDesignProps = {design?: Partial<Design>; durationInFrames?: number};
const withDesign = <P extends object>(Component: React.FC<P>) => {
  const Wrapped: React.FC<P & WithDesignProps> = (props) => (
    <WithDesign design={props.design}>
      <Component {...props} />
    </WithDesign>
  );
  return Wrapped;
};

const base = {fps: 25, width: 1920, height: 1080};
const dur = ({props}: {props: WithDesignProps}) => ({durationInFrames: props.durationInFrames ?? 125});

export const Root: React.FC = () => (
  <>
    <Composition id="Title" component={withDesign(FiftyTitle) as any} {...base} durationInFrames={125} calculateMetadata={dur as any}
      defaultProps={{kicker: 'Celebrating the retirement of', name_lines: ['First', 'Last'], subline: 'With gratitude from all of us', photo: 'cover.png'}} />
    <Composition id="SectionCard" component={withDesign(FiftySection) as any} {...base} durationInFrames={100} calculateMetadata={dur as any}
      defaultProps={{numeral: 'I', kicker: 'Part one', title: "What you've meant to us"}} />
    <Composition id="MessageSlide" component={withDesign(MessageSlide) as any} {...base} durationInFrames={175} calculateMetadata={dur as any}
      defaultProps={{kicker: 'A note for you', text: 'It has been a joy working with you. You have left an amazing legacy.'}} />
    <Composition id="EndCard" component={withDesign(FiftyEnd) as any} {...base} durationInFrames={88} calculateMetadata={dur as any}
      defaultProps={{line1: 'Congratulations', line2: 'Happy retirement'}} />
    <Composition id="NoteSlide" component={withDesign(NoteSlide) as any} {...base} durationInFrames={450} calculateMetadata={dur as any}
      defaultProps={{lines: ['A note from the family.']}} />
    <Composition id="MemorialEnd" component={withDesign(MemorialEnd) as any} {...base} durationInFrames={300} calculateMetadata={dur as any}
      defaultProps={{lead: ['Thank you'], body: ['In loving memory'], name: 'First Last', dates: '1942 – 2026'}} />
    <Composition id="Montage" component={withDesign(Montage) as any} {...base} durationInFrames={250} calculateMetadata={dur as any}
      defaultProps={{photos: ['cover.png']}} />
    <Composition id="Subtitles" component={withDesign(Subtitles) as any} {...base} durationInFrames={100} calculateMetadata={dur as any}
      defaultProps={{cues: [[0.2, 3.5, 'A subtitle line']]}} />
    <Composition id="NameLabel" component={withDesign(NameLabel) as any} {...base} durationInFrames={100} calculateMetadata={dur as any}
      defaultProps={{name: 'Kevin Sánchez'}} />
  </>
);
