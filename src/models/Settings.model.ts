import mongoose from "mongoose";

// サブドキュメントのインターフェース定義
interface ISignature {
  name: String;
  image: String;
}

// インターフェース定義
export interface ISettings {
  _id?: mongoose.Types.ObjectId;
  invoiceLogo?: String;
  signature?: ISignature;
  userId: mongoose.Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

// スキーマ定義
const signatureSchema = new mongoose.Schema<ISignature>(
  {
    name: { type: String, default: null },
    image: { type: String, default: null },
  },
  { _id: false }
);

// メインスキーマ定義
const settingsSchema = new mongoose.Schema<ISettings>(
  {
    invoiceLogo: { type: String, default: null },
    signature: signatureSchema,
    userId: {
      type: mongoose.Schema.ObjectId,
      ref: "user",
      required: true,
    },
  },
  { timestamps: true }
);

// モデル作成
const SettingsModel =
  mongoose.models.setting || mongoose.model("setting", settingsSchema);

export default SettingsModel;
