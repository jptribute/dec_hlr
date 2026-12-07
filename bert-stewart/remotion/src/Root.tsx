import React from 'react';
import {Composition} from 'remotion';
import {Title} from './Title';
import {BertTitle, ParkCard} from './BertTitle';
import {SectionCard, MessageSlide, EndCard, NameLabel, NoteSlide, MemorialEnd} from './Cards';
import {WithDesign, Design} from './design';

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
    <Composition id="Title" component={withDesign(Title) as any} {...base} durationInFrames={125} calculateMetadata={dur as any}
      defaultProps={{kicker: 'Celebrating the retirement of', name_lines: ['First', 'Last'], subline: 'With gratitude from all of us', photo: 'cover.png'}} />
    <Composition id="BertTitle" component={withDesign(BertTitle) as any} {...base} durationInFrames={150} calculateMetadata={dur as any}
      defaultProps={{variant: 'park', kicker: 'Congratulations, Quitter', name_lines: ['Bert', 'Stewart'], subline: 'Let the next adventure begin', photo: 'bert_round.png'}} />
    <Composition id="ParkCard" component={withDesign(ParkCard) as any} {...base} durationInFrames={110} calculateMetadata={dur as any}
      defaultProps={{kind: 'section', numeral: 'I', title: 'Thanks to you'}} />
    <Composition id="SectionCard" component={withDesign(SectionCard) as any} {...base} durationInFrames={100} calculateMetadata={dur as any}
      defaultProps={{numeral: 'I', kicker: 'Part one', title: "What you've meant to us"}} />
    <Composition id="MessageSlide" component={withDesign(MessageSlide) as any} {...base} durationInFrames={175} calculateMetadata={dur as any}
      defaultProps={{kicker: 'A note for you', text: 'It has been a joy working with you. You have left an amazing legacy.'}} />
    <Composition id="EndCard" component={withDesign(EndCard) as any} {...base} durationInFrames={88} calculateMetadata={dur as any}
      defaultProps={{line1: 'Congratulations', line2: 'Happy retirement'}} />
    <Composition id="NoteSlide" component={withDesign(NoteSlide) as any} {...base} durationInFrames={450} calculateMetadata={dur as any}
      defaultProps={{lines: ['A note from the family.']}} />
    <Composition id="MemorialEnd" component={withDesign(MemorialEnd) as any} {...base} durationInFrames={300} calculateMetadata={dur as any}
      defaultProps={{lead: ['Thank you'], body: ['In loving memory'], name: 'First Last', dates: '1942 – 2026'}} />
    <Composition id="NameLabel" component={withDesign(NameLabel) as any} {...base} durationInFrames={100} calculateMetadata={dur as any}
      defaultProps={{name: 'Kevin Sánchez'}} />
  </>
);
