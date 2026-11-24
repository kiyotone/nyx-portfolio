/* Single source of truth for who Kirtan is. The page renders it and the
   Reference desk builds its system prompt from it, so the two never drift. */

export const profile = {
  name: 'Kirtan Kunwar',
  role: 'Software engineer',
  place: 'Kathmandu, Nepal',
  lede:
    'I write engines and renderers in C++, co-authored a paper on neural super-resolution for rendering, and built the sign-in system for a national health platform.',
  interests: 'real-time rendering, light transport, and AI for games.',
  email: 'kunwarkirtan36@gmail.com',
  github: 'https://github.com/kiyotone',
  linkedin: 'https://www.linkedin.com/in/kirtan-kunwar',
} as const;

export const paper = {
  title: 'Wavelet-Space Representations for Neural Super-Resolution in Rendering Pipelines',
  venue: 'Computers & Graphics (Elsevier)',
  year: 2026,
  doi: 'https://doi.org/10.1016/j.cag.2026.104591',
  authors: ['Prateek Poudel', 'Prashant Aryal', 'Kirtan Kunwar', 'Navin Nepal', 'Dinesh Baniya Kshatri'],
  contribution:
    'I built the Unreal Engine C++ plugin that extracted G-buffers and temporal features to construct the training dataset.',
  /* The paper's result, kept as the paper's and never as a personal stat. */
  /* As stated in the abstract (arXiv:2508.16024). */
  result: 'The paper reports that the wavelet formulation improves PSNR by 1.5 dB and reduces LPIPS by 17% on average, with a modest runtime overhead.',
  preprint: 'https://arxiv.org/abs/2508.16024',
  code: 'https://github.com/Prateek61/WDSS',
} as const;
