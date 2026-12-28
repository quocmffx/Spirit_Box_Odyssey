import { _decorator, Color, Component, Graphics, Label, Node, UITransform } from 'cc';
import { SAMPLE_SNAPSHOT, toCardView } from './cardView';

const { ccclass } = _decorator;

/** Gắn vào node Canvas. Chỉ hiển thị, đang dùng GIÁ TRỊ MẪU. */
@ccclass('Main')
export class Main extends Component {
  start(): void {
    const view = toCardView(SAMPLE_SNAPSHOT);

    const card = this.createNode('LinhHapCard', this.node);
    card.addComponent(UITransform).setContentSize(560, 320);
    const background = card.addComponent(Graphics);
    background.fillColor = new Color(14, 23, 18, 255);
    background.roundRect(-280, -160, 560, 320, 24);
    background.fill();

    this.addLabel(card, view.title, 56, 90);
    this.addLabel(card, view.linhThach, 36, 0);
    this.addLabel(card, view.luotMo, 36, -70);
    this.addLabel(card, '(giá trị mẫu)', 24, -130);
  }

  private createNode(name: string, parent: Node): Node {
    const node = new Node(name);
    node.layer = parent.layer; // cùng layer UI thì camera của Canvas mới vẽ
    parent.addChild(node);
    return node;
  }

  private addLabel(parent: Node, text: string, fontSize: number, y: number): void {
    const node = this.createNode('Label', parent);
    node.setPosition(0, y, 0);
    const label = node.addComponent(Label);
    label.string = text;
    label.color = fontSize === 56 ? new Color(111, 211, 168, 255) : Color.WHITE;
    label.fontSize = fontSize;
    label.lineHeight = fontSize + 8;
  }
}
