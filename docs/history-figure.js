export function sourceFigure(photo){
  const figure=document.createElement('figure');
  const image=document.createElement('img');
  image.src=photo.file;
  image.alt=photo.alt;
  image.style.cssText='display:block;max-width:100%;height:auto';
  const caption=document.createElement('figcaption');
  caption.textContent=photo.caption ?? photo.credit;
  if(photo.caption)figure.style.cssText='margin:1em 0;break-inside:avoid';
  figure.append(image,caption);
  return figure;
}
