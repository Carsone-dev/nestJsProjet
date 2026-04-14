import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException
} from "@nestjs/common";
import { SignupDto } from "./dto/signupDto";
import { PrismaService } from "src/prisma/prisma.service";
import * as bcrypt from "bcrypt";
import { MailerService } from "src/mailer/mailer.service";
import { SigninDto } from "./dto/signinDto";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import * as speakeasy from "speakeasy";
import { ResetPasswordDemandDto } from "./dto/resetPasswordDemandDto";
import { ResetPasswordConfirmationDto } from "./dto/resetPasswordConfirmationDto";
import { DeleteAccountDto } from "./dto/deleteAccountDto";
@Injectable()
export class AuthService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly emailService: MailerService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) {}
  async signup(signupDto: SignupDto) {
    //destructuration de l'objet
    // Verifier si l'utilisateur est deja inscrit
    const { email, password, username } = signupDto;
    const user = await this.prismaService.user.findFirst({ where: { email } });
    if (user) {
      throw new ConflictException("User with this email already exists");
    }
    const hash = await bcrypt.hash(password, 10);
    await this.prismaService.user.create({
      data: {
        email,
        username,
        password: hash
      }
    });
    //**Envoyer un email de configuration */
    await this.emailService.sendSignupConfirmation(email);
    return { message: "User created successfully" };
  }
  async signin(signinDto: SigninDto) {
    const { email, password } = signinDto;
    //** Vérifier si l'utilisateur est deja inscrit
    const user = await this.prismaService.user.findFirst({ where: { email } });
    if (!user) throw new NotFoundException("user not found");
    const match = await bcrypt.compare(password, user.password);
    // ** Comparer le mot de passe
    if (!match) throw new UnauthorizedException("Password does not match");
    //** Retourner un jeton jwt */
    const payload = {
      sub: user.userId,
      email: user.email
    };
    const token = this.jwtService.sign(payload, {
      expiresIn: "2h",
      secret: this.configService.get<string>("SECRET_KEY")
    });
    return {
      token,
      user: {
        username: user.username,
        email: user.email
      }
    };
  }

  async resetPasswordDemand(resetPasswordDemandDto: ResetPasswordDemandDto) {
    const { email } = resetPasswordDemandDto;
    const user = await this.prismaService.user.findFirst({ where: { email } });
    if (!user) throw new NotFoundException("user not found");
    const otpSecret =
      this.configService.get<string>("OTP_SECRET") || "DEFAULTOTPSECRET";
    const code = speakeasy.totp({
      secret: otpSecret,
      digits: 5,
      step: 60 * 15,
      encoding: "base32"
    });

    const url = `http://localhost:3000/reset-password-confirmation?code=${code}&email=${encodeURIComponent(
      email
    )}`;
    await this.emailService.sendResetPassword(email, url, code);
    return { data: "Reset password email has been sent" };
  }
  async resetPasswordConfirmation(
    resetPasswordConfirmationDto: ResetPasswordConfirmationDto
  ) {
    const { code, email, password } = resetPasswordConfirmationDto;
    const user = await this.prismaService.user.findFirst({ where: { email } });
    if (!user) throw new NotFoundException("user not found");
    const match = speakeasy.totp.verify({
      secret: this.configService.get<string>("OTP_CODE")!,
      encoding: "base32",
      token: code,
      step: 60 * 15,
      digits: 5
    });
    if (!match) throw new UnauthorizedException("Invalid or expired code");
    const hash = await bcrypt.hash(password, 10);
    await this.prismaService.user.update({
      where: { email },
      data: {
        password: hash
      }
    });
    return { data: "Password updated" };
  }

  async deleteAccount(userId: number, deleteAccountDto: DeleteAccountDto) {
    const { password } = deleteAccountDto;
    const user = await this.prismaService.user.findUnique({
      where: { userId }
    });
    if (!user) throw new NotFoundException("user not found");
    const match = await bcrypt.compare(password, user.password);
    // ** Comparer le mot de passe
    if (!match) throw new UnauthorizedException("Password does not match");
    await this.prismaService.user.delete({ where: { userId } });

    return { data: "User successfuly delete" };
  }
}
