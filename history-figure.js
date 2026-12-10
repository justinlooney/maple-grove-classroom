export function sourceFigure(photo){
  const figure=document.createElement('figure');
  const image=document.createElement('img');
  image.src=photo.file;
  image.alt=photo.alt;
  image.style.cssText='display:block;max-width:100%;height:auto';
  const caption=document.createElement('figcaption');
  caption.textContent=photo.credit;
  figure.append(image,caption);
  return figure;
}
