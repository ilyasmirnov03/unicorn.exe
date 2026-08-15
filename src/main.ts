import './style.css';
import { gameInit, gameUpdate, gameUpdatePost, gameRender, gameRenderPost } from './game';
import { engineInit } from 'littlejsengine';

engineInit(
  gameInit,
  gameUpdate,
  gameUpdatePost,
  gameRender,
  gameRenderPost,
  ['tiles.png'],
);
