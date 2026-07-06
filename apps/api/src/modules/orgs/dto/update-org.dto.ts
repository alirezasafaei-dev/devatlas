import {
  IsOptional,
  IsString,
  IsUrl,
  Length,
  IsBoolean,
} from "class-validator";

export class UpdateOrgDto {
  @IsOptional()
  @IsString()
  @Length(2, 100)
  name?: string;

  @IsOptional()
  @IsString()
  @Length(0, 500)
  description?: string;

  @IsOptional()
  @IsUrl()
  logoUrl?: string;

  @IsOptional()
  @IsBoolean()
  allowInvites?: boolean;

  @IsOptional()
  @IsBoolean()
  requireAdminApproval?: boolean;
}
